import "./style.css";
import { covered, loadingScreen } from "./load";

const $$ = <T extends Element = HTMLElement>(q: string, from: ParentNode = document) => [...from.querySelectorAll<T>(q)];
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

// The opening. Everything else on the page works without it.
const open = document.querySelector<HTMLElement>(".open");
if (open) {
  if (!still) open.classList.add("fly");
  const screen = loadingScreen(still);
  const begin = async () => {
    const [{ start }] = await Promise.all([import("./scene"), document.fonts.ready]);
    screen.at(0.35);
    const go = await start(open.querySelector("canvas")!, open, (x) => screen.at(0.35 + x * 0.65));
    await screen.full;
    // The flat mark on screen, on the loading screen or behind the words, becomes the 3D one in the same spot.
    const top = scrollY < innerHeight * 0.3;
    const flat = covered() ? screen.mark : open.querySelector(".fallback");
    go(top && !still && flat ? flat.getBoundingClientRect() : undefined);
    screen.leave(top);
  };
  begin().catch((e) => {
    open.classList.remove("fly");
    open.classList.add("flat");
    screen.leave(true);
    console.warn("3D opening not available", e);
  });
}

// Clips load when they come near the screen and play only while they are on it.
const near = new IntersectionObserver((list) => {
  for (const { target, isIntersecting } of list) {
    const v = target as HTMLVideoElement;
    if (isIntersecting && !v.src) { v.src = v.dataset.src!; v.load(); }
    if (isIntersecting && !still) v.play().catch(() => undefined);
    else v.pause();
  }
}, { rootMargin: "80px" });
// The still picture of a clip is fetched a little before it scrolls into view.
const ahead = new IntersectionObserver((es) => es.forEach((e) => {
  if (!e.isIntersecting) return;
  const v = e.target as HTMLVideoElement;
  v.poster = v.dataset.poster!;
  ahead.unobserve(v);
}), { rootMargin: "900px 500px" });
$$<HTMLVideoElement>("video.clip").forEach((v) => { if (still) v.controls = true; ahead.observe(v); near.observe(v); });

// The header takes the colour of whatever is under it.
const bars = $$("[data-bar]");
const head = document.querySelector<HTMLElement>(".top");
if (bars.length && head) {
  let queued = false;
  const paint = () => {
    queued = false;
    const y = head.offsetHeight / 2;
    let on = bars[0];
    for (const b of bars) { const r = b.getBoundingClientRect(); if (r.top <= y && r.bottom > y) on = b; }
    let bar = on.dataset.bar!;
    if (on.classList.contains("open") && Number(on.style.getPropertyValue("--p")) > 0.72) bar = "#262826,#ffffff";
    const [c, ink] = bar.split(",");
    head.style.setProperty("--c", c);
    head.style.setProperty("--on", ink);
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(paint); } };
  addEventListener("scroll", ask, { passive: true });
  addEventListener("bar", ask);
  paint();
}

/** Marks one button in a group as chosen. */
const choose = (b: HTMLElement) => $$("button", b.parentElement!).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));

// Websites: pick a look, drag the edge
for (const demo of $$('[data-demo="site"]')) {
  const win = demo.querySelector<HTMLElement>(".window")!, rail = demo.querySelector<HTMLElement>(".rail")!;
  const grip = demo.querySelector<HTMLElement>(".grip")!, label = demo.querySelector<HTMLElement>("[data-size]")!;
  let touched = false;
  // On a narrow screen there is no room to drag, so the whole site is shown scaled down as a computer, a tablet or a phone.
  const sizes = { desktop: [820, 760], tablet: [640, 800], phone: [330, 660] } as const;
  type Screen = keyof typeof sizes;
  let screen: Screen = "desktop";
  const small = () => rail.clientWidth < 560;
  const fit = (to: Screen = screen) => {
    screen = to;
    $$("[data-screen]", demo).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.screen === to)));
    if (!small()) { win.style.cssText = ""; return; }
    const [w, h] = sizes[to];
    win.style.cssText = `width:${w}px;height:${h}px;transform:translate(-50%,-50%) scale(${Math.min((rail.clientWidth - 24) / w, (rail.clientHeight - 24) / h).toFixed(4)})`;
  };
  $$("[data-screen]", demo).forEach((b) => b.addEventListener("click", () => { touched = true; win.classList.add("auto"); fit(b.dataset.screen as Screen); }));
  const set = (px: number) => {
    const max = rail.clientWidth, min = Math.min(250, max);
    const w = Math.max(min, Math.min(max, px));
    win.style.width = `${w}px`;
    const name = w < 420 ? "Phone" : w < 620 ? "Tablet" : "Desktop";
    label.textContent = name;
    grip.setAttribute("aria-valuenow", String(Math.round(((w - min) / (max - min || 1)) * 100)));
    grip.setAttribute("aria-valuetext", name);
  };
  label.textContent = rail.clientWidth < 420 ? "Phone" : rail.clientWidth < 620 ? "Tablet" : "Desktop";
  grip.addEventListener("pointerdown", (e) => {
    e.preventDefault(); touched = true; grip.focus({ preventScroll: true }); grip.setPointerCapture(e.pointerId);
    const x0 = e.clientX, w0 = win.offsetWidth;
    // The window is centred, so each pixel dragged changes both sides.
    const move = (m: PointerEvent) => set(w0 + (m.clientX - x0) * 2);
    grip.addEventListener("pointermove", move);
    grip.addEventListener("lostpointercapture", () => grip.removeEventListener("pointermove", move), { once: true });
  });
  grip.addEventListener("keydown", (e) => {
    const d = { ArrowLeft: -40, ArrowDown: -40, ArrowRight: 40, ArrowUp: 40 }[e.key];
    if (d) { e.preventDefault(); touched = true; set(win.offsetWidth + d); }
  });
  fit();
  new ResizeObserver(() => { if (small() || win.style.transform) fit(); else if (win.style.width && win.offsetWidth >= rail.clientWidth) set(rail.clientWidth); }).observe(rail);
  $$("[data-look]", demo.querySelector(".pick")!).forEach((b) => b.addEventListener("click", () => {
    choose(b);
    win.dataset.look = b.dataset.look;
    $$(".look", win).forEach((l) => (l.hidden = !l.classList.contains(b.dataset.look!)));
  }));
  // Show once, by itself, what the handle does.
  if (!still) new IntersectionObserver(([e], o) => {
    if (!e.isIntersecting) return;
    o.disconnect();
    setTimeout(() => {
      if (touched) return;
      win.classList.add("auto");
      if (small()) { fit("phone"); return; }
      set(300);
      setTimeout(() => { if (!touched) set(rail.clientWidth); setTimeout(() => win.classList.remove("auto"), 1100); }, 1900);
    }, 500);
  }, { threshold: 0.6 }).observe(rail);
}

// Each service panel stays put while the next one slides over it. A panel taller than the screen first scrolls to its end.
const panels = $$(".service");
if (panels.length && !still) {
  const settle = () => panels.forEach((p) => p.style.setProperty("--stop", `${Math.min(0, innerHeight - p.offsetHeight)}px`));
  const sized = new ResizeObserver(settle);
  panels.forEach((p) => sized.observe(p));
  addEventListener("resize", settle);
}

// Apps: the same app on both phones
for (const demo of $$('[data-demo="app"]')) {
  $$("[data-os]", demo).forEach((b) => b.addEventListener("click", () => {
    choose(b);
    demo.classList.toggle("android", b.dataset.os === "android");
    $$("[data-store]", demo).forEach((a) => (a.hidden = a.dataset.store !== b.dataset.os));
  }));
}

// Lead handling: send a lead and watch it being dealt with
for (const demo of $$('[data-demo="lead"]')) {
  const f = demo.querySelector("form")!, items = $$(".flow li", demo);
  let timers: number[] = [];
  const run = () => {
    timers.forEach(clearTimeout);
    const name = f.querySelector("input")!.value.trim() || "Sara";
    const need = f.querySelector("select")!.value.toLowerCase();
    const put = (k: string, t: string) => (demo.querySelector(`[data-l="${k}"]`)!.textContent = t);
    put("in", `${name} asked for ${need}`);
    put("reply", `Hi ${name}, thanks for asking about ${need}. Does tomorrow at 10:00 work for a quick call?`);
    put("card", name);
    if (still) return;
    const crm = demo.querySelector<HTMLElement>(".crm")!;
    crm.dataset.at = "0";
    items.forEach((li) => li.classList.add("wait"));
    timers = items.map((li, i) => window.setTimeout(() => li.classList.remove("wait"), [150, 1100, 2100, 3900][i]));
    timers.push(window.setTimeout(() => (crm.dataset.at = "1"), 2700), window.setTimeout(() => (crm.dataset.at = "2"), 3500));
  };
  f.addEventListener("submit", (e) => { e.preventDefault(); run(); });
}

// Workflows: steps you can drag, joined by wires that carry the work
for (const demo of $$('[data-demo="wire"]')) {
  const board = demo.querySelector<HTMLElement>(".board")!, svg = board.querySelector("svg")!;
  const step = (id: string) => board.querySelector<HTMLElement>(`[data-id="${id}"]`)!;
  const wires = [["order", "stock"], ["order", "invoice"], ["stock", "pack"], ["invoice", "sheet"]];
  const say = demo.querySelector<HTMLElement>("[role=status]")!, button = demo.querySelector<HTMLButtonElement>(".btn")!;
  svg.innerHTML = wires.map(() => `<path class="wire"/><path class="live" pathLength="1"/>`).join("");
  const draw = () => {
    const down = board.clientWidth < 560;
    wires.forEach(([a, b], i) => {
      const p = step(a), q = step(b);
      const d = down
        ? [p.offsetLeft + p.offsetWidth / 2, p.offsetTop + p.offsetHeight, q.offsetLeft + q.offsetWidth / 2, q.offsetTop]
        : [p.offsetLeft + p.offsetWidth, p.offsetTop + p.offsetHeight / 2, q.offsetLeft, q.offsetTop + q.offsetHeight / 2];
      const k = Math.max(30, Math.abs(down ? d[3] - d[1] : d[2] - d[0]) / 2);
      const path = down ? `M${d[0]} ${d[1]}C${d[0]} ${d[1] + k} ${d[2]} ${d[3] - k} ${d[2]} ${d[3]}` : `M${d[0]} ${d[1]}C${d[0] + k} ${d[1]} ${d[2] - k} ${d[3]} ${d[2]} ${d[3]}`;
      svg.children[i * 2].setAttribute("d", path);
      svg.children[i * 2 + 1].setAttribute("d", path);
    });
  };
  const place = (el: HTMLElement, x: number, y: number) => {
    el.style.left = `${Math.max(0, Math.min(board.clientWidth - el.offsetWidth, x))}px`;
    el.style.top = `${Math.max(0, Math.min(board.clientHeight - el.offsetHeight, y))}px`;
    draw();
  };
  $$(".step", board).forEach((el) => {
    el.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "touch" && !e.isPrimary) return;
      e.preventDefault(); el.setPointerCapture(e.pointerId); el.focus({ preventScroll: true });
      const x = e.clientX - el.offsetLeft, y = e.clientY - el.offsetTop;
      const move = (m: PointerEvent) => place(el, m.clientX - x, m.clientY - y);
      el.addEventListener("pointermove", move);
      el.addEventListener("lostpointercapture", () => el.removeEventListener("pointermove", move), { once: true });
    });
    el.addEventListener("keydown", (e) => {
      const d = { ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -20], ArrowDown: [0, 20] }[e.key];
      if (d) { e.preventDefault(); place(el, el.offsetLeft + d[0], el.offsetTop + d[1]); }
    });
  });
  const wait = (ms: number) => new Promise((r) => setTimeout(r, still ? 0 : ms));
  const run = async () => {
    button.disabled = true;
    $$(".done,.go", board).forEach((x) => x.classList.remove("done", "go"));
    say.textContent = "An order just came in.";
    step("order").classList.add("done");
    await wait(450);
    for (const pair of [[0, 1], [2, 3]]) {
      pair.forEach((i) => svg.children[i * 2 + 1].classList.add("go"));
      await wait(750);
      pair.forEach((i) => step(wires[i][1]).classList.add("done"));
      say.textContent = pair[0] === 0 ? "Stock checked, invoice written." : "Packed, billed and reported. Nobody typed a thing.";
      await wait(450);
    }
    button.disabled = false;
    button.textContent = "Run it again";
  };
  button.addEventListener("click", run);
  new ResizeObserver(draw).observe(board);
  document.fonts?.ready.then(draw);
  if (!still) new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); run(); } }, { threshold: 0.8 }).observe(board);
}

// The games: full-screen slides
const show = document.querySelector<HTMLElement>(".games");
if (show) {
  const list = show.querySelector<HTMLElement>(".slides")!, slides = $$(".slide", list), dots = $$("[data-slide]", show);
  let at = 0;
  const go = (i: number) => list.scrollTo({ left: ((i + slides.length) % slides.length) * list.clientWidth, behavior: still ? "auto" : "smooth" });
  const sync = () => {
    const x = list.scrollLeft / list.clientWidth;
    if (!still) slides.forEach((s, i) => { if (Math.abs(i - x) < 1.2) s.style.setProperty("--x", (i - x).toFixed(3)); });
    const i = Math.round(x);
    if (i === at || !slides[i]) return;
    at = i;
    const { c, on } = slides[i].dataset as { c: string; on: string };
    show.style.setProperty("--c", c);
    show.style.setProperty("--on", on);
    show.dataset.bar = `${c},${on}`;
    dispatchEvent(new Event("bar"));
    dots.forEach((d, n) => (n === i ? d.setAttribute("aria-current", "true") : d.removeAttribute("aria-current")));
  };
  list.addEventListener("scroll", () => requestAnimationFrame(sync), { passive: true });
  dots.forEach((d, i) => d.addEventListener("click", () => go(i)));
  $$("[data-go]", show).forEach((b) => b.addEventListener("click", () => go(at + Number(b.dataset.go))));
  list.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); go(at + (e.key === "ArrowRight" ? 1 : -1)); }
  });
}

const form = document.querySelector<HTMLFormElement>("#contact-form");
const note = document.querySelector<HTMLElement>("#form-status");

if (form && note) {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    form.classList.add("tried");
    if (!form.checkValidity()) {
      note.textContent = "Please fill in every field, with an email address we can reply to.";
      form.querySelector<HTMLElement>(":invalid")?.focus();
      return;
    }
    const button = form.querySelector("button")!;
    button.disabled = true;
    note.textContent = "Sending...";
    const fields = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const key = "2V63q4R5heVI0HEPI";
    const service = "service_qq8bzo6";
    try {
      const { send } = await import("@emailjs/browser");
      // Ours first: if only the automatic reply fails, the message has still arrived.
      await send(service, "template_3j307mm", { ...fields, to_email: "nick@oxadevelopments.com" }, key);
      await send(service, "template_ljd9z1v", fields, key).catch(() => undefined);
      form.reset();
      form.classList.remove("tried");
      note.textContent = "Thanks, your message is on its way to us.";
    } catch {
      note.textContent = "That didn't send. Please try again, or write to nick@oxadevelopments.com.";
    } finally {
      button.disabled = false;
    }
  });
}
