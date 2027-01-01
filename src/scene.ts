// The opening: the OXA mark as a real object, with the things we make circling it.
// Scrolling flies the camera into the mark until its dark face fills the screen.
import {
  LoadingManager, CanvasTexture, CatmullRomCurve3, Color, ExtrudeGeometry, Group, LinearFilter, Mesh, MeshBasicMaterial, MeshPhysicalMaterial,
  NeutralToneMapping, Path, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, Shape, ShapeGeometry, SphereGeometry,
  SRGBColorSpace, Texture, TextureLoader, TubeGeometry, Vector2, Vector3, VideoTexture, WebGLRenderer, DirectionalLight, type BufferGeometry,
} from "three";
import outline from "./mark.json";

/** Big soft lights on a pale ground, so glossy surfaces get clean studio reflections. */
function studioLight(renderer: WebGLRenderer) {
  const room = new Scene();
  room.background = new Color("#77777a");
  const lamp = (w: number, h: number, x: number, y: number, z: number, power: number, tint = "#ffffff") => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(tint).multiplyScalar(power) }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    room.add(m);
  };
  lamp(5, 5, 0, 7, 1, 9);
  lamp(2, 8, -7, 1, 3, 8);
  lamp(1.4, 8, 7, 1, 2, 7, "#ffe3a0");
  // Slim panels behind the camera: they slide across the mark's flat face as it turns.
  lamp(0.9, 7, 2.6, 1, 8, 5);
  lamp(0.35, 7, 3.9, 1, 7.6, 7);
  lamp(1.1, 7, -2.2, 0, 8, 1.8, "#eef0f2");
  lamp(0.5, 7, -4.6, 0, 7, 6);
  lamp(9, 5, 0, -6, 0, 1.6, "#ffc52e");
  const gen = new PMREMGenerator(renderer);
  const env = gen.fromScene(room, 0.03).texture;
  gen.dispose();
  return env;
}

function rounded(w: number, h: number, r: number) {
  const s = new Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y).lineTo(x + w - r, y).quadraticCurveTo(x + w, y, x + w, y + r).lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h).lineTo(x + r, y + h).quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r).quadraticCurveTo(x, y, x + r, y);
  return s;
}

/** A flat face with rounded corners and a picture that fits it edge to edge. */
function face(w: number, h: number, r: number, map: Texture) {
  const g = new ShapeGeometry(rounded(w, h, r), 8);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  return new Mesh(g, new MeshBasicMaterial({ map, toneMapped: false }));
}

const slab = (shape: Shape, depth: number, bevel: number) =>
  new ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 4, curveSegments: 10 }).translate(0, 0, -depth / 2);

const plastic = (color: string, roughness = 0.3) => new MeshPhysicalMaterial({ color, roughness, clearcoat: 1, clearcoatRoughness: 0.15 });

/** A drawn web page for the floating browser window. */
function sitePicture() {
  const c = document.createElement("canvas");
  c.width = 1024; c.height = 680;
  const x = c.getContext("2d")!;
  const box = (fill: string, l: number, t: number, w: number, h: number, r = 0) => { x.fillStyle = fill; x.beginPath(); x.roundRect(l, t, w, h, r); x.fill(); };
  box("#fff", 0, 0, 1024, 680);
  box("#e9e9e6", 0, 0, 1024, 64);
  ["#ff6b57", "#ffc52e", "#2f9e5b"].forEach((f, i) => box(f, 26 + i * 34, 22, 20, 20, 10));
  box("#fff", 150, 14, 720, 36, 18);
  box("#2257e0", 0, 64, 1024, 380);
  box("#fff", 64, 140, 430, 44, 8); box("#fff", 64, 200, 330, 44, 8);
  box("#a9c0ff", 64, 272, 380, 16, 8); box("#a9c0ff", 64, 300, 300, 16, 8);
  box("#ffc52e", 64, 346, 180, 54, 27);
  x.fillStyle = "#ffc52e"; x.beginPath(); x.arc(770, 250, 128, 0, 7); x.fill();
  x.fillStyle = "#ff6b57"; x.beginPath(); x.moveTo(600, 444); x.lineTo(760, 220); x.lineTo(920, 444); x.fill();
  x.fillStyle = "#102a78"; x.beginPath(); x.moveTo(740, 444); x.lineTo(870, 290); x.lineTo(1000, 444); x.fill();
  [0, 1, 2].forEach((i) => { box("#f1f1ee", 64 + i * 306, 484, 284, 150, 16); box(["#ff6b57", "#2f9e5b", "#ffc52e"][i], 86 + i * 306, 506, 48, 48, 12); box("#262826", 86 + i * 306, 572, 170, 14, 7); box("#b9b9b4", 86 + i * 306, 598, 220, 10, 5); });
  return c;
}

const clamp = (x: number) => Math.min(1, Math.max(0, x));
/** Lets the page draw a frame, so the loading screen keeps moving between the heavy steps. */
const breathe = () => new Promise<void>((r) => setTimeout(r, 0));

/** Gets everything ready behind the loading screen. The function it returns starts the show. */
export async function start(canvas: HTMLCanvasElement, section: HTMLElement, progress: (x: number) => void) {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = NeutralToneMapping;
  const scene = new Scene();
  scene.environment = studioLight(renderer);
  await breathe();
  const key = new DirectionalLight("#ffffff", 1.6);
  key.position.set(-3, 5, 6);
  scene.add(key);
  const camera = new PerspectiveCamera(30, 1, 0.01, 60);
  const world = new Group();
  scene.add(world);

  // The mark
  const v = (s: number[][]) => s.map(([x, y]) => new Vector2(x, y));
  const shape = new Shape(v(outline[0]));
  shape.holes = outline.slice(1).map((h) => new Path(v(h)));
  const mark = new Mesh(
    new ExtrudeGeometry(shape, { depth: 0.3, bevelEnabled: true, bevelThickness: 0.032, bevelSize: 0.015, bevelSegments: 5 }).translate(0, 0, -0.15),
    new MeshPhysicalMaterial({ color: "#5d605c", roughness: 0.16, metalness: 1, clearcoat: 0.6, clearcoatRoughness: 0.05 }),
  );
  world.add(mark);
  await breathe();

  // The things around it
  const videos: HTMLVideoElement[] = [];
  const manager = new LoadingManager();
  const pictures = new Promise<void>((done) => {
    manager.onLoad = done;
    manager.onProgress = (_, n, all) => progress(0.1 + (n / all) * 0.6);
  });
  const textures: Texture[] = [];
  const loader = new TextureLoader(manager);
  const picture = (src: string) => {
    const t = loader.load(src);
    textures.push(t);
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  };
  const phone = (clip: string, body: string, moving = true) => {
    const poster = picture(`/video/${clip}.webp`);
    const g = new Group();
    g.add(new Mesh(slab(rounded(0.52, 1.1, 0.085), 0.05, 0.014), plastic(body, 0.25)));
    const screen = face(0.476, 1.03, 0.062, poster);
    screen.position.z = 0.0402;
    g.add(screen);
    if (!moving) return g;
    const el = document.createElement("video");
    Object.assign(el, { muted: true, loop: true, playsInline: true, preload: "auto" });
    el.dataset.src = `/video/${clip}.mp4`;
    videos.push(el);
    el.addEventListener("playing", () => {
      const t = new VideoTexture(el);
      t.colorSpace = SRGBColorSpace;
      t.minFilter = LinearFilter;
      (screen.material as MeshBasicMaterial).map = t;
    }, { once: true });
    return g;
  };
  const browser = () => {
    const g = new Group();
    g.add(new Mesh(slab(rounded(1.24, 0.84, 0.06), 0.05, 0.014), plastic("#ffffff", 0.35)));
    const t = new CanvasTexture(sitePicture());
    t.colorSpace = SRGBColorSpace;
    t.anisotropy = 8;
    const f = face(1.19, 0.79, 0.045, t);
    f.position.z = 0.0402;
    g.add(f);
    return g;
  };
  const character = (name: string, w: number, h: number, height: number) => {
    const m = new Mesh(new PlaneGeometry((height * w) / h, height), new MeshBasicMaterial({ map: picture(`/art/${name}.webp`), transparent: true, alphaTest: 0.35, toneMapped: false }));
    return m;
  };
  const bubble = () => {
    const s = rounded(0.66, 0.44, 0.18);
    const g = new Group();
    g.add(new Mesh(slab(s, 0.12, 0.04), plastic("#2f9e5b")));
    const tail = new Shape([new Vector2(-0.2, -0.14), new Vector2(-0.02, -0.14), new Vector2(-0.24, -0.34)]);
    g.add(new Mesh(slab(tail, 0.1, 0.02), plastic("#2f9e5b")));
    for (const x of [-0.15, 0, 0.15]) {
      const dot = new Mesh(new SphereGeometry(0.045, 24, 16), plastic("#ffffff"));
      dot.position.set(x, 0, 0.1);
      g.add(dot);
    }
    return g;
  };
  /** Three steps joined by a cable: an automation. */
  const chain = () => {
    const g = new Group();
    const at = [new Vector3(-0.34, 0.14, 0), new Vector3(0.02, -0.14, 0), new Vector3(0.36, 0.14, 0)];
    g.add(new Mesh(new TubeGeometry(new CatmullRomCurve3(at), 40, 0.026, 12) as BufferGeometry, plastic("#ffffff")));
    at.forEach((p, i) => {
      const b = new Mesh(slab(rounded(0.25, 0.25, 0.075), 0.12, 0.035), plastic(["#ff6b57", "#2257e0", "#ffffff"][i]));
      b.position.copy(p);
      g.add(b);
    });
    return g;
  };

  // Phones get fewer things and larger ones, so nothing is cut off and the battery lasts.
  const handheld = canvas.clientWidth / canvas.clientHeight <= 1.05;
  const things: { o: Group | Mesh; a: number; y: number; r: number; flat?: boolean; lean: number }[] = handheld ? [
    { o: phone("golden-crust", "#161716"), a: 1.15, y: -0.12, r: 1, lean: -0.08 },
    { o: character("tuck-wave", 429, 617, 0.84), a: 2.45, y: -0.34, r: 1, flat: true, lean: 0 },
    { o: browser(), a: 3.7, y: 0.42, r: 0.9, lean: 0.07 },
    { o: phone("rocket-stuffers", "#ff6b57", false), a: 4.95, y: 0.2, r: 1, lean: 0.1 },
    { o: character("mabel-wave", 510, 610, 0.84), a: 6.1, y: -0.34, r: 1, flat: true, lean: 0 },
  ] : [
    { o: phone("golden-crust", "#161716"), a: 0.9, y: 0.02, r: 1, lean: -0.08 },
    { o: browser(), a: 2.02, y: 0.52, r: 1.02, lean: 0.07 },
    { o: character("tuck-wave", 429, 617, 0.86), a: 2.8, y: -0.42, r: 1, flat: true, lean: 0 },
    { o: phone("neonbeam", "#ffffff"), a: 3.6, y: 0.18, r: 1.02, lean: 0.1 },
    { o: bubble(), a: 4.35, y: 0.72, r: 0.98, lean: -0.1 },
    { o: character("mabel-wave", 510, 610, 0.86), a: 5.0, y: -0.42, r: 1, flat: true, lean: 0 },
    { o: phone("rocket-stuffers", "#ff6b57"), a: 5.72, y: 0.3, r: 1, lean: -0.1 },
    { o: chain(), a: 0.1, y: -0.62, r: 1, lean: 0.12 },
  ];
  things.forEach((t) => world.add(t.o));
  await breathe();

  const words = section.querySelector<HTMLElement>(".say-it")!;
  let quality = 1, w = 0, h = 0, wide = true, top = 0, tall = 0;
  const size = () => {
    // The scene is laid out for the part of the screen that is always visible (h).
    // On phones the canvas goes on below it, for when the browser's bars shrink; the camera just sees further down there.
    const all = canvas.clientHeight;
    w = canvas.clientWidth; h = Math.min(all, words.parentElement!.offsetHeight);
    wide = w / h > 1.05;
    renderer.setPixelRatio(Math.max(1, Math.min(devicePixelRatio, wide ? 1.75 : 1.7) * quality));
    renderer.setSize(w, all, false);
    camera.aspect = w / h;
    if (all > h) camera.setViewOffset(w, h, 0, 0, w, all);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
    tall = canvas.parentElement!.offsetHeight;
    // Where the words end, as a share of the height: on upright screens the mark hangs below them.
    top = (words.offsetTop + words.offsetHeight + 22) / h;
  };

  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  const goal = new Vector3(), from = new Vector3(), look = new Vector3();
  const ease = (t: number) => t * t * (3 - 2 * t);

  // Where the flat mark was when the show began: the 3D mark starts exactly there, then moves to its own place.
  let begin: { s: number; x: number; y: number } | undefined;
  const place = (r: DOMRect) => {
    const c = canvas.getBoundingClientRect();
    const k = 2 * Math.tan((camera.fov * Math.PI) / 360);
    const s0 = ((r.height / 2.1) * k) / h;
    const s = (s0 * 6.5) / (1 + 0.15 * s0);
    const seen = k * (6.5 - 0.15 * s);
    return { s, x: ((r.left + r.width / 2 - c.left) / c.width - 0.5) * seen * camera.aspect, y: (0.5 - (r.top + r.height / 2 - c.top) / h) * seen };
  };
  /** Shoots a little past its mark and settles. */
  const pop = (x: number) => { const t = clamp(x) - 1; return 1 + 2.4 * t * t * t + 1.4 * t * t; };

  const touch = matchMedia("(hover: none) and (pointer: coarse)").matches;
  let p = 0, before = 0, rolling = false, shown = true, dark = false;

  function frame(ms: number) {
    const t = ms / 1000;
    const room = section.offsetHeight - tall;
    const aim = still || room < 50 ? 0 : clamp(-section.getBoundingClientRect().top / room);
    // A finger moves the page in uneven steps: on touch screens the camera glides after it.
    const follow = touch && ms > before ? 1 - Math.exp((before - ms) / 55) : 1;
    before = ms;
    p = Math.abs(aim - p) < 0.0015 ? aim : p + (aim - p) * follow;
    rolling = p !== aim;
    section.style.setProperty("--p", p.toFixed(3));
    words.style.visibility = p > 0.34 ? "hidden" : "";
    if (p > 0.72 !== dark) { dark = !dark; dispatchEvent(new Event("bar")); }
    // On phones the clip stands still during the flight, and once the next screen covers the mark nothing is drawn.
    const show = touch ? p < 0.04 : p < 0.85;
    if (show !== shown) { shown = show; videos.forEach((x) => (show ? x.play().catch(() => undefined) : x.pause())); }
    if (p > 0.85) return;
    const fly = ease(Math.min(1, p / 0.8));
    // First a slow lean, then the swing into place
    const go = begin ? clamp(t / 1.5) : 1;
    const move = go < 0.5 ? 4 * go * go * go : 1 - Math.pow(2 - 2 * go, 3) / 2;
    pointer.sx += (pointer.x - pointer.sx) * 0.05;
    pointer.sy += (pointer.y - pointer.sy) * 0.05;

    const aspect = w / h;
    // Upright screens: fill the room between the words and the bottom edge
    const room2 = (1 - top) * 3.48;
    const scale = wide ? Math.min(1.1, aspect / 1.42) : Math.min(0.95, aspect * 1.5, room2 / 2.24);
    world.scale.setScalar(scale);
    world.position.set(wide ? 0.235 * aspect * 3.45 : 0, wide ? -0.06 : -1.74 + room2 / 2 + 0.05 * scale, 0);
    if (begin && move < 1) {
      world.scale.setScalar(begin.s + (scale - begin.s) * move);
      world.position.x = begin.x + (world.position.x - begin.x) * move;
      world.position.y = begin.y + (world.position.y - begin.y) * move;
    }

    const yaw = -0.42 + Math.sin(t * 0.45) * 0.16 + pointer.sx * 0.28;
    mark.rotation.set((0.05 + pointer.sy * 0.14) * (1 - fly) * move, (yaw * move - (1 - move) * (move ? Math.PI * 2 : 0)) * (1 - fly), 0);

    const spin = (still ? 0.25 : t * 0.16) + fly * 1.4 + (1 - move) * -1.6;
    things.forEach((n, i) => {
      // They burst out from behind the mark, one after the other
      const out = begin ? pop((t - 0.6 - i * 0.07) / 0.85) : 1;
      const spread = Math.max(0.1, out) * (1 + fly * 2.2);
      n.o.visible = out > 0.02;
      const a = n.a + spin;
      n.o.position.set(Math.cos(a) * (wide ? 1.27 : Math.min(1.1, (aspect * 1.74) / scale - 0.37)) * n.r * spread, n.y * spread + Math.sin(a) * -0.2 + Math.sin(t * 0.9 + i * 1.7) * 0.035, Math.sin(a) * 1.25 * spread);
      n.o.scale.setScalar(Math.max(0.01, out));
      if (n.flat) n.o.rotation.y = pointer.sx * 0.15;
      else n.o.rotation.set(0.04 + Math.sin(t * 0.7 + i) * 0.04, Math.cos(a) * 0.5 + pointer.sx * 0.2, n.lean);
    });

    // Camera: from the studio view to the middle of the mark's heavy stroke
    from.set(pointer.sx * 0.12, 0.1 - pointer.sy * 0.08, 6.5);
    goal.set(world.position.x - 0.045 * scale, world.position.y + 0.04 * scale, 0.172 * scale + 0.045);
    const near = Math.pow(fly, 0.55);
    camera.position.set(from.x + (goal.x - from.x) * near, from.y + (goal.y - from.y) * near, from.z + (goal.z - from.z) * near);
    look.set(camera.position.x * near, camera.position.y * near, camera.position.z - 6);
    camera.lookAt(look);
    renderer.render(scene, camera);
  }

  let t0 = 0;
  // A phone that can't keep up gets a slightly softer picture instead of a jerky one.
  let last = 0, slow = 0, seen = 0;
  const loop = (ms: number) => {
    t0 ||= ms;
    const took = ms - last;
    last = ms;
    if (took < 200 && ++seen > 30) {
      if (took > 24) slow++;
      // Never in the middle of a scroll: changing the size makes the picture skip.
      if (seen >= 90 && !rolling) { if (slow > seen / 3 && quality > (touch ? 0.8 : 0.5)) { quality *= 0.75; size(); } seen = slow = 0; }
    }
    frame(ms - t0);
  };
  size();
  progress(0.1);
  await pictures;
  for (const t of textures) { if (t.image) renderer.initTexture(t); await breathe(); }
  progress(0.8);
  await renderer.compileAsync(scene, camera);
  frame(0);
  progress(1);

  return (flat?: DOMRect) => {
    if (flat) begin = place(flat);
    new ResizeObserver(() => { size(); if (still) frame(0); }).observe(canvas);
    frame(0);
    section.classList.add("live");
    if (still) return;
    videos.forEach((x) => { x.src = x.dataset.src!; });
    addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") { pointer.x = (e.clientX / innerWidth) * 2 - 1; pointer.y = (e.clientY / innerHeight) * 2 - 1; } }, { passive: true });
    // Nothing runs while the opening is off screen.
    new IntersectionObserver(([e]) => {
      renderer.setAnimationLoop(e.isIntersecting ? loop : null);
      videos.forEach((x) => (e.isIntersecting && shown ? x.play().catch(() => undefined) : x.pause()));
    }).observe(section);
  };
}
