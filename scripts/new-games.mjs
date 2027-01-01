// Looks at OXA's App Store page and adds what is new to the website:
// - a game that isn't on the site gets its own page, made from its App Store text and pictures
// - a "Coming soon" game that is released gets its store link, so it moves to "Out now"
// It only adds. It never changes or removes a game. Results go in src/auto.json and public/art.
// .github/workflows/new-games.yml runs it. By hand: npm install --no-save sharp && node scripts/new-games.mjs
import fs from "node:fs";
import path from "node:path";
import { build } from "esbuild";
import sharp from "sharp";

const DEVELOPER = 6823724548; // OXA's App Store developer page
const COUNTRIES = ["us", "gb", "de", "mk"];
const root = path.resolve(import.meta.dirname, "..");
const file = path.join(root, "src/auto.json");
const auto = JSON.parse(fs.readFileSync(file, "utf8"));

const bundle = await build({ entryPoints: [path.join(root, "src/games.ts")], bundle: true, format: "esm", write: false });
const { games } = await import("data:text/javascript;base64," + Buffer.from(bundle.outputFiles[0].text).toString("base64"));

const get = async (url) => {
  const r = await fetch(url, { signal: AbortSignal.timeout(30_000), headers: { "accept-language": "en" } });
  return r.ok ? r : null;
};
const appId = (url) => url?.match(/id(\d+)/)?.[1];
const base = (name) => name.split(/:| [-–—|] /)[0].trim();
const plain = (s) => s.normalize("NFKD").replace(/[^a-z0-9]/gi, "").toLowerCase();

/* ---------- what is in the stores ---------- */

const found = new Map();
let answered = 0;
for (const country of COUNTRIES) {
  const r = await get(`https://itunes.apple.com/lookup?id=${DEVELOPER}&entity=software&limit=200&country=${country}`);
  if (!r) continue;
  answered++;
  for (const a of (await r.json()).results)
    if (a.wrapperType === "software" && a.primaryGenreName === "Games" && new Date(a.releaseDate) <= new Date() && !found.has(a.trackId)) found.set(a.trackId, a);
}
if (!answered) throw new Error("The App Store didn't answer. Nothing was changed.");

/** The Google Play address, if the game is really out there. */
const play = async (bundleId) => {
  const url = `https://play.google.com/store/apps/details?id=${bundleId}`;
  const page = await get(url + "&hl=en&gl=us").then((r) => r?.text(), () => null);
  return page && !page.includes("Pre-register") ? url : undefined;
};

/* ---------- App Store text to page text ---------- */

const tidy = (s) => s.replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, "").replace(/\s+/g, " ").trim();
/** As many whole sentences as fit. */
const fit = (text, max) => {
  const parts = text.match(/[^.!?]+(?:[.!?]+|$)\s*/g) ?? [text];
  let s = "";
  for (const p of parts) { if ((s + p).trim().length > max) break; s += p; }
  if (s) return s.trim();
  return text.length <= max ? text : text.slice(0, max).replace(/[\s,;:]+\S*$/, "") + "...";
};
const isTitle = (l) => l.length < 50 && /[A-Z]/.test(l) && l === l.toUpperCase();
const bullet = /^[•●▪◦‣✓✔*–—-]\s*/;

const words = (app) => {
  const lines = app.description.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const prose = [], facts = [];
  let title = "";
  for (const raw of lines) {
    const l = tidy(raw);
    if (!l) continue;
    if (bullet.test(l)) { if (title && facts.length < 3) { facts.push({ title, text: fit(l.replace(bullet, "").replace(/^./, (c) => c.toUpperCase()), 130) }); title = ""; } }
    else if (isTitle(l)) title = l[0] + l.slice(1).toLowerCase();
    else if (title) { if (facts.length < 3) facts.push({ title, text: fit(l, 130) }); title = ""; }
    else if (!/https?:|www\./.test(l) && !facts.length) prose.push(l);
  }
  const line = fit(prose[0] ?? base(app.trackName), 120);
  const rest = [(prose[0] ?? "").slice(line.length).trim(), ...prose.slice(1)].filter(Boolean).join(" ");
  return { line, about: rest ? fit(rest, 420) : line, facts: facts.map((f) => ({ ...f, text: /[.!?]$/.test(f.text) ? f.text : f.text + "." })) };
};

const kind = (app) => {
  const g = app.genres.filter((x) => !["Games", "Entertainment"].includes(x));
  return g.find((x) => x !== "Casual") ?? g[0] ?? "Mobile";
};

/* ---------- pictures and colours ---------- */

const picture = async (url, size) => {
  const r = await get(url.replace(/\/[^/]+$/, `/${size}.png`)) ?? await get(url);
  if (!r) throw new Error(`Couldn't load a picture: ${url}`);
  return Buffer.from(await r.arrayBuffer());
};
const light = ([r, g, b]) => [r, g, b].map((v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((t, v, i) => t + v * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a, b) => { const [x, y] = [light(a), light(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
const hex = (c) => "#" + c.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("").toUpperCase();

/** The strongest colour of the icon, with a text colour that is easy to read on it. */
const colours = async (icon) => {
  const px = await sharp(icon).removeAlpha().resize(40, 40, { fit: "fill" }).raw().toBuffer();
  const bins = Array.from({ length: 18 }, () => ({ w: 0, c: [0, 0, 0] }));
  for (let i = 0; i < px.length; i += 3) {
    const c = [px[i], px[i + 1], px[i + 2]], max = Math.max(...c), min = Math.min(...c), d = max - min;
    if (d < 40) continue;
    const h = max === c[0] ? ((c[1] - c[2]) / d + 6) % 6 : max === c[1] ? (c[2] - c[0]) / d + 2 : (c[0] - c[1]) / d + 4;
    const b = bins[Math.floor(h * 3) % 18], w = d / 255;
    b.w += w; b.c = b.c.map((v, k) => v + c[k] * w);
  }
  const best = bins.sort((a, b) => b.w - a.w)[0];
  let color = best.w ? best.c.map((v) => v / best.w) : [38, 40, 38];
  const dark = [28, 28, 26], white = [255, 255, 255];
  const ink = contrast(color, white) >= 3 ? white : dark;
  while (contrast(color, ink) < 4.6) color = color.map((v) => (ink === white ? v * 0.95 : v + (255 - v) * 0.05));
  return { color: hex(color), ink: hex(ink) };
};
const rounded = (w, h, r) => Buffer.from(`<svg width="${w}" height="${h}"><rect width="${w}" height="${h}" rx="${r}"/></svg>`);

const pictures = async (app, slug) => {
  const art = (name) => path.join(root, "public/art", `${slug}-${name}`);
  const icon = await sharp(await picture(app.artworkUrl512, "512x512bb")).resize(512, 512).png().toBuffer();
  const look = await colours(icon);
  const urls = (app.screenshotUrls.length ? app.screenshotUrls : app.ipadScreenshotUrls).slice(0, 6);
  if (!urls.length) throw new Error(`${app.trackName} has no screenshots`);
  const shots = await Promise.all(urls.map(async (u) => {
    const img = sharp(await picture(u, "1290x2796bb"));
    const { width, height } = await img.metadata();
    const tall = height / width > 1.7; // anything wider is shown whole, on the game's colour
    return img.resize(640, 1390, { fit: tall ? "cover" : "contain", background: look.color }).flatten({ background: look.color }).png().toBuffer();
  }));
  // Written only once everything has loaded
  await sharp(icon).webp({ quality: 88 }).toFile(art("icon.webp"));
  for (const [i, s] of shots.entries()) await sharp(s).webp({ quality: 82 }).toFile(art(`${i + 1}.webp`));
  const phone = (s) => sharp(s).resize(290, 630).composite([{ input: rounded(290, 630, 36), blend: "dest-in" }]).png().toBuffer();
  const tile = await sharp(icon).resize(320, 320).composite([{ input: rounded(320, 320, 72), blend: "dest-in" }]).png().toBuffer();
  await sharp({ create: { width: 1200, height: 630, channels: 3, background: look.color } })
    .composite([{ input: tile, left: 110, top: 155 }, ...(shots[1] ? [{ input: await phone(shots[1]), left: 860, top: 0 }] : []), { input: await phone(shots[0]), left: 540, top: 0 }])
    .jpeg({ quality: 86 }).toFile(art("share.jpg"));
  return { ...look, shots: shots.length };
};

/* ---------- put it together ---------- */

const news = [];
const link = async (g, key, url) => {
  if (!url || g[key]) return;
  const own = auto.games.find((x) => x.slug === g.slug);
  if (own) own[key] = url; else (auto.links[g.slug] ??= {})[key] = url;
  g[key] = url;
  news.push(`${g.name} is on ${key === "appStore" ? "the App Store" : "Google Play"}`);
};

for (const app of [...found.values()].sort((a, b) => a.releaseDate.localeCompare(b.releaseDate))) {
  const store = app.trackViewUrl.replace(/\?.*$/, "").replace(/(apps\.apple\.com)\/[a-z]{2}\//, "$1/");
  const name = base(app.trackName);
  const known = games.find((g) => appId(g.appStore) === String(app.trackId)) ?? games.find((g) => !g.appStore && plain(g.name) === plain(name));
  if (known) {
    await link(known, "appStore", store);
    if (!known.googlePlay) await link(known, "googlePlay", await play(app.bundleId));
    continue;
  }
  let slug = name.normalize("NFKD").replace(/[\u0300-\u036f'’]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || `game-${app.trackId}`;
  if (["art", "video", "games", "assets"].includes(slug) || games.some((g) => g.slug === slug)) slug += `-${app.trackId}`;
  const g = {
    slug, name, kind: kind(app), ...words(app),
    price: app.price ? `${app.formattedPrice} on the App Store.` : "Free to play.",
    appStore: store, googlePlay: await play(app.bundleId),
    ...(await pictures(app, slug)),
    tileShot: 1, video: false,
    legal: ["support", "privacy", "terms"].filter((l) => fs.existsSync(path.join(root, "public", slug, `${l}.html`))),
  };
  auto.games.push(g);
  games.push(g);
  news.push(`${name} is new`);
}

// A game can also come out on Android first
for (const g of games.filter((g) => !g.appStore && !g.googlePlay)) await link(g, "googlePlay", await play(`com.oxadevelopments.${plain(g.slug)}`));

if (news.length) fs.writeFileSync(file, JSON.stringify(auto, null, 2) + "\n");
console.log(news.length ? news.join("\n") : "Nothing new.");
if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `news=${news.join(", ")}\n`);
