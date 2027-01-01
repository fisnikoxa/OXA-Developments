import mark from "./mark.json";
import { games, isOut, out, soon, socials, type Game } from "./games";

const SITE = "https://oxadevelopments.com";
const words = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
const count = (n: number) => words[n] ?? String(n);
const Count = (n: number) => count(n).replace(/^./, (c) => c.toUpperCase());

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const art = (name: string, alt: string, size: [number, number], extra = "") =>
  `<img src="/art/${name}.webp" alt="${esc(alt)}" width="${size[0]}" height="${size[1]}" ${extra || 'loading="lazy"'}>`;
/** Real footage of a game or app. It loads and plays only while it is on screen (see main.ts). */
const clip = (name: string, label: string) =>
  `<video class="clip" muted loop playsinline preload="none" data-poster="/video/${name}.webp" data-src="/video/${name}.mp4" width="480" height="1040" aria-label="${esc(label)}"></video>`;
/** The game on a phone: its video, or the first screenshot while there is none. */
const play = (g: Game) =>
  g.video === false ? `<img class="clip" src="/art/${g.slug}-${g.tileShot}.webp" alt="${esc(g.name)} on a phone" width="640" height="1390" loading="lazy">` : clip(g.slug, `${g.name} on a phone`);
const shot = (g: Game, n: number, extra = "") => art(`${g.slug}-${n}`, `${g.name} screenshot`, [640, 1390], extra);
const colors = (g: Game) => `style="--c:${g.color};--on:${g.ink}"`;

const logoSizes: Record<string, [number, number]> = {
  "golden-crust-logo": [648, 433],
  "rocket-stuffers-logo": [897, 409],
  "hop-on-hippo-logo": [1014, 648],
};
const heroSizes: Record<string, [number, number]> = {
  gull: [900, 966],
  "tuck-cheer": [500, 617],
  "mabel-cheer": [560, 610],
  "mabel-point": [562, 610],
};

const services = [
  {
    id: "websites",
    title: "Websites",
    text: "Fast, modern, responsive websites built with the latest stack, and designed to turn visitors into clients.",
    points: ["Custom design and branding", "Lightning-fast performance", "SEO-ready and mobile-first"],
  },
  {
    id: "apps",
    title: "Apps",
    text: "Cross-platform web and mobile apps tailored to your business, from a first version to full-scale production.",
    points: ["Web, iPhone and Android", "Scalable architecture", "End-to-end product builds"],
  },
  {
    id: "leads",
    title: "Lead handling",
    text: "Automated lead capture, qualification and follow-up, so no opportunity slips through the cracks.",
    points: ["Instant lead capture", "Automated follow-ups", "CRM and pipeline sync"],
  },
  {
    id: "workflows",
    title: "Custom workflows",
    text: "Bespoke automations that connect your tools and remove manual work, built around your exact process.",
    points: ["Tool integrations and APIs", "Process automation", "Tailored to your workflow"],
  },
];

const quotes = [
  { text: "We're delighted with the results. They demonstrated a deep understanding of our needs. Communication was excellent. A solution that exceeds our expectations.", name: "Sergio Afonso", role: "Director, Absolute Translations" },
  { text: "Great comms, great work, great responsiveness, quick turnaround, and very reasonable rates, so very good value-for-money.", name: "Matthew Stellar", role: "Co-Founder, Mbay Mobility" },
  { text: "They were great to work with. Quick replies, intelligent suggestions, overall great experience.", name: "Ben Gavin", role: "Account Executive, Fieldwire" },
];

const quote = (q: (typeof quotes)[number]) =>
  `<figure><blockquote>${esc(q.text)}</blockquote><figcaption><b>${q.name}</b> ${esc(q.role)}</figcaption></figure>`;

const clients = `<ul class="clients" aria-label="Clients">
  <li><img src="/Absolute%20Logo.png" alt="Absolute Translations" width="640" height="170" loading="lazy"></li>
  <li><img class="tall" src="/TAV%20logo.png" alt="Texas Auto Value" width="1042" height="738" loading="lazy"></li>
  <li><img src="/mbay%20mobility.png" alt="Mbay Mobility" width="1280" height="377" loading="lazy"></li>
</ul>`;

interface Page {
  path: string;
  title: string;
  description: string;
  image?: string;
  body: string;
  /** Attributes for <body>, such as the game's colours. */
  attrs?: string;
  jsonLd?: object;
}

const nav = (path: string) => {
  const link = (to: string, text: string, on: boolean) => `<a href="${to}"${on ? ' aria-current="page"' : ""}>${text}</a>`;
  return `<a class="skip" href="#main">Skip to content</a>
<header class="top"><div class="wrap">
  <a class="mark" href="/" aria-label="OXA home"><svg width="35" height="40" viewBox="0 0 1785 2048" aria-hidden="true"><use href="/oxa-mark.svg#m"/></svg><span>OXA</span></a>
  <nav aria-label="Main"><a href="/#services">Services</a>${link("/games/", "Games", path === "/games/" || games.some((g) => path === `/${g.slug}/`))}<a class="wide" href="/#clients">Clients</a><a class="btn small" href="/#contact">Start a project</a></nav>
</div></header>`;
};

const footer = `<footer class="foot"><div class="wrap">
  <div class="cols">
    <div><h2>Out now</h2><ul>${out.map((g) => `<li><a href="/${g.slug}/">${esc(g.name)}</a></li>`).join("")}</ul></div>
    ${soon.length ? `<div><h2>Coming soon</h2><ul>${soon.map((g) => `<li><a href="/${g.slug}/">${esc(g.name)}</a></li>`).join("")}</ul></div>` : ""}
    <div><h2>Studio</h2><ul>${services.map((v) => `<li><a href="/#${v.id}">${v.title}</a></li>`).join("")}<li><a href="/#contact">Contact</a></li></ul></div>
    ${socials.length ? `<div><h2>Follow</h2><ul>${socials.map((s) => `<li><a href="${s.url}" rel="me noopener">${esc(s.name)}</a></li>`).join("")}</ul></div>` : ""}
  </div>
  <p>© ${new Date().getFullYear()} OXA Developments</p>
</div><svg class="giant" viewBox="0 0 1785 1000" aria-hidden="true"><use href="/oxa-mark.svg#m" width="1785" height="2048"/></svg></footer>`;

/** The OXA mark as plain lines, in the same measures as the 3D one, so one can turn into the other. */
const markPaths = mark.map((c) => `M${c.map(([x, y]) => `${+x.toFixed(3)} ${+(-y).toFixed(3)}`).join("L")}Z`);
const markBox = "-0.95 -1.05 1.9 2.1";
const markSvg = `<path fill="#161716" stroke="#161716" stroke-width=".03" stroke-linejoin="round" fill-rule="evenodd" d="${markPaths.join("")}"/>`;

// The loading screen of the home page. It is part of the page, not of the scripts, so it shows at once.
// If something never arrives, it leaves by itself after eight seconds.
const loadHead = `<style>
.load { position: fixed; inset: 0; height: 100vh; height: 100svh; z-index: 50; display: grid; place-items: center; background: #ffc52e; box-shadow: 0 50vh 0 50vh #ffc52e; visibility: hidden; opacity: 0; transition: opacity .28s, visibility .28s; touch-action: none; }
.loading .load { visibility: visible; opacity: 1; transition: none; }
.load svg { height: min(36vh, 66vw); overflow: visible; }
.load .line { fill: none; stroke: #161716; stroke-width: .03; stroke-linejoin: round; stroke-dasharray: 1 1; stroke-dashoffset: 1; animation: draw .8s cubic-bezier(.5, 0, .2, 1) forwards; }
@keyframes draw { to { stroke-dashoffset: 0; } }
@media (prefers-reduced-motion: reduce) { .load .line { stroke-dashoffset: 0; } .load #wave { transform: translateY(-1.2px); } }
</style>
<script>if(!location.hash){document.documentElement.classList.add("loading");setTimeout(function(){document.documentElement.classList.remove("loading")},8000)}
// The pictures of the 3D opening start loading now, not after its code has arrived (same lists as in scene.ts)
(innerWidth/innerHeight<=1.05?["/video/golden-crust","/video/rocket-stuffers","/art/tuck-wave","/art/mabel-wave"]:["/video/golden-crust","/video/neonbeam","/video/rocket-stuffers","/art/tuck-wave","/art/mabel-wave"]).forEach(function(n){var l=document.createElement("link");l.rel="preload";l.as="image";l.crossOrigin="";l.href=n+".webp";document.head.append(l)})</script>`;
const wavePath = `M-1 0${Array.from({ length: 4 }, (_, i) => `q.25 ${i % 2 ? "" : "-"}.09 .5 0`).join("")}${Array.from({ length: 4 }, (_, i) => `q.25 ${i % 2 ? "" : "-"}.09 .5 0`).join("")}V2.4H-1Z`;
const loadBody = `<div class="load" aria-hidden="true"><svg viewBox="${markBox}">
<defs><clipPath id="ink"><path id="wave" d="${wavePath}" transform="translate(0 1.1)"/></clipPath></defs>
${markPaths.map((d, i) => `<path class="line" pathLength="1" style="animation-delay:${i * 60}ms" d="${d}"/>`).join("")}
<g clip-path="url(#ink)">${markSvg}</g></svg></div>`;

const layout = (p: Page) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.description)}">
<link rel="canonical" href="${SITE}${p.path}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="OXA Developments">
<meta property="og:url" content="${SITE}${p.path}">
<meta property="og:title" content="${esc(p.title)}">
<meta property="og:description" content="${esc(p.description)}">
<meta property="og:image" content="${SITE}${p.image ?? "/art/share.jpg"}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" href="/oxa-logo.png" media="(prefers-color-scheme: light)">
<link rel="icon" type="image/png" href="/oxa-logo-light.png" media="(prefers-color-scheme: dark)">
${p.jsonLd ? `<script type="application/ld+json">${JSON.stringify(p.jsonLd).replace(/</g, "\\u003c")}</script>` : ""}
<link rel="stylesheet" href="/src/style.css">
${p.path === "/" ? loadHead : ""}
<script type="module" src="/src/main.ts"></script>
</head>
<body ${p.attrs ?? ""}>
${p.path === "/" ? loadBody : ""}
${nav(p.path)}
<main id="main">
${p.body}
</main>
${footer}
</body>
</html>
`;

const stores = (g: Game) =>
  isOut(g)
    ? `<p class="stores">${g.appStore ? `<a class="btn" href="${g.appStore}">Get it on the App Store</a>` : ""}${g.googlePlay ? `<a class="btn" href="${g.googlePlay}">Get it on Google Play</a>` : ""}</p>`
    : `<p class="stores"><span class="tag">Coming soon</span></p>`;

const where = (g: Game) => (g.appStore && g.googlePlay ? "iPhone, iPad and Android" : g.appStore ? "iPhone and iPad" : g.googlePlay ? "Android" : "Coming soon");

/** A tile in the game's own colours, with a phone leaning in from the corner. */
const tile = (g: Game) => `<li class="tile" ${colors(g)}>
  <div class="words"><h3><a href="/${g.slug}/">${esc(g.name)}</a></h3><p>${esc(g.line)}</p><p class="meta">${where(g)}</p></div>
  <div class="phone">${play(g)}</div>
</li>`;

/** A smaller tile for games that aren't out yet. */
const soonTile = (g: Game) => `<li class="soon" ${colors(g)}>
  ${art(`${g.slug}-wide`, "", [1024, 500])}
  <div class="words"><h3><a href="/${g.slug}/">${esc(g.name)}</a></h3><p>${esc(g.line)}</p></div>
</li>`;

const has = (n: number) => `${count(n)} ${n === 1 ? "is" : "are"}`;

/** Three sample businesses for the website demo. Made up, and said so next to it. */
const looks = [
  { id: "bakery", label: "Bakery", name: "Crumb", h: "Warm bread, every morning at seven", p: "Sourdough, pastries and coffee on the corner of Mill Street.", b: "Order for pickup", open: "Open until 18:00", pic: ["cat", 680, 796], cards: [["loaf", "Sourdough", "€4.50"], ["croissant", "Croissant", "€2.20"], ["muffin", "Berry muffin", "€2.80"]] },
  { id: "bikes", label: "Bike shop", name: "Northside", h: "Your bike, back on the road today", p: "Repairs, rentals and new bikes, with honest prices up front.", b: "Book a repair", open: "Next slot 14:30", pic: ["bike", 900, 642], cards: [["tools", "Repairs", "from €15"], ["helmet", "Rentals", "€12 a day"], ["bike-blue", "New bikes", "from €390"]] },
  { id: "homes", label: "Architect", name: "Fold", h: "Homes that fit the place they stand in", p: "We design small houses for difficult, beautiful plots of land.", b: "See our houses", open: "Free first visit", pic: ["house", 1000, 610], cards: [["house-small", "Houses", "90 to 220 m²"], ["cabin", "Cabins", "35 to 80 m²"], ["annex", "Extensions", "from 20 m²"]] },
] as const;

const websiteDemo = `<div class="demo site-demo" data-demo="site">
  <div class="pick" role="group" aria-label="Choose a sample business">${looks.map((l, i) => `<button type="button" aria-pressed="${i === 0}" data-look="${l.id}">${l.label}</button>`).join("")}</div>
  <div class="rail"><div class="window" data-look="bakery">
    <div class="bar"><i></i><i></i><i></i><span></span></div>
    <div class="page">${looks.map((l) => `<div class="look ${l.id}"${l.id === "bakery" ? "" : " hidden"}>
      <div class="lnav"><b>${l.name}</b><span>${l.cards.map((c) => `<u>${c[1]}</u>`).join("")}</span></div>
      <div class="lhero"><div><small>${l.open}</small><strong>${l.h}</strong><p>${l.p}</p><em>${l.b}</em></div>${art(l.pic[0], "", [l.pic[1], l.pic[2]], 'loading="lazy" fetchpriority="low"')}</div>
      <div class="lcards">${l.cards.map((c) => `<div>${art(`site-${c[0]}`, "", [240, 240], 'loading="lazy"')}<p><b>${c[1]}</b>${c[2]}</p></div>`).join("")}</div></div>`).join("")}</div>
    <div class="grip" role="slider" tabindex="0" aria-label="Screen width" aria-valuemin="0" aria-valuemax="100" aria-valuenow="100" aria-valuetext="Desktop"><span></span></div>
  </div></div>
  <div class="pick sizes" role="group" aria-label="Choose a screen"><button type="button" aria-pressed="true" data-screen="desktop">Computer</button><button type="button" aria-pressed="false" data-screen="tablet">Tablet</button><button type="button" aria-pressed="false" data-screen="phone">Phone</button></div>
  <p class="hint"><span class="drag"><b data-size>Desktop</b> Drag the edge to shrink it to a phone. </span>Sample businesses.</p>
</div>`;

const appDemo = `<div class="demo app-demo" data-demo="app">
  <div class="handsets">
    <div class="device back"><img src="/art/the-stage-1.webp" alt="The Stage sign-in screen" width="640" height="1390" loading="lazy"></div>
    <div class="device front">${clip("the-stage", "The Stage running: two people on stage while the room votes")}</div>
  </div>
  <div class="aside">
    <h4>The Stage</h4>
    <p>Our own app: one live room with two mics. Anyone can take a turn, and the room votes on who stays.</p>
    <div class="pick" role="group" aria-label="Choose a phone"><button type="button" aria-pressed="true" data-os="ios">iPhone</button><button type="button" aria-pressed="false" data-os="android">Android</button></div>
    <p class="stores"><a class="btn light" data-store="ios" href="https://apps.apple.com/app/the-stage-live-mic/id6823724546">Get it on the App Store</a><a class="btn light" data-store="android" hidden href="https://play.google.com/store/apps/details?id=app.thestage.mobile">Get it on Google Play</a></p>
    <p class="meta">For adults 18 and over.</p>
  </div>
</div>`;

const leadDemo = `<div class="demo lead-demo" data-demo="lead">
  <form novalidate><h4>Be a customer</h4>
    <label for="lead-name">Your name<input id="lead-name" value="Sara" autocomplete="off" maxlength="24"></label>
    <label for="lead-need">What do you need?<select id="lead-need"><option>A quote</option><option>A repair</option><option>A table for six</option></select></label>
    <button class="btn">Send it</button>
    <p class="meta">A demo. Nothing you type leaves this page.</p>
  </form>
  <ol class="flow" aria-live="polite">
    <li><time>0 s</time><div><b>Lead captured</b><p data-l="in">Sara asked for a quote</p></div></li>
    <li><time>2 s</time><div><b>Reply sent</b><p class="say" data-l="reply">Hi Sara, thanks for asking about a quote. Does tomorrow at 10:00 work for a quick call?</p></div></li>
    <li><time>3 s</time><div><b>Added to your CRM</b><div class="crm"><span>New</span><span>Contacted</span><span>Booked</span><em data-l="card">Sara</em></div></div></li>
    <li><time>1 day</time><div><b>No answer? It follows up by itself</b><p>You only step in when somebody is ready to talk.</p></div></li>
  </ol>
</div>`;

// Line drawings on a 24 x 24 grid, one per workflow step
const stepIcons: Record<string, string> = {
  order: "M3 4h2.4l2.3 10.5h9.8L20 7.5H6.2M9 19.2h.01M16.5 19.2h.01",
  stock: "M12 3l8 4.2v9.6L12 21l-8-4.2V7.2zM4 7.2l8 4.3 8-4.3M12 11.5V21",
  invoice: "M6 3h12v18l-3-2-3 2-3-2-3 2zM9.5 8h5M9.5 12h5",
  pack: "M4 5h16v11h-8l-4.5 4v-4H4zM8.5 9h7M8.5 12h4",
  sheet: "M4 20h16M7 16v-4M12 16V6M17 16V9",
};
const steps = [
  ["order", "New order", "Online shop", 3, 36], ["stock", "Check stock", "Warehouse", 37, 7], ["invoice", "Write invoice", "Accounting", 37, 65], ["pack", "Tell the packer", "Team chat", 71, 24], ["sheet", "Update report", "Spreadsheet", 71, 68],
] as const;
const flowDemo = `<div class="demo wire-demo" data-demo="wire">
  <div class="board"><svg aria-hidden="true"></svg>${steps.map(([id, t, tool, x, y]) => `<div class="step" tabindex="0" role="button" aria-label="${t}. Move with the arrow keys" data-id="${id}" style="--sx:${x}%;--sy:${y}%"><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${stepIcons[id]}"/></svg></i><b>${t}</b><span>${tool}</span></div>`).join("")}</div>
  <div class="row"><button class="btn light" type="button">Run it</button><p class="hint" role="status">Press run, or drag the steps around.</p></div>
</div>`;

const demos: Record<string, string> = { websites: websiteDemo, apps: appDemo, leads: leadDemo, workflows: flowDemo };
const grounds: Record<string, [string, string]> = { websites: ["#ffffff", "#262826"], apps: ["#6a1b3d", "#ffffff"], leads: ["#ffc52e", "#262826"], workflows: ["#2257e0", "#ffffff"] };

// The panels stick while the next one slides over them, so links aim at a plain marker in front of each.
const service = (v: (typeof services)[number]) => `<span class="spot" id="${v.id}"></span><section class="service" data-bar="${grounds[v.id].join()}" style="--c:${grounds[v.id][0]};--on:${grounds[v.id][1]}"><div class="wrap">
  <div class="about-it"><h3>${v.title}</h3><p class="lead">${esc(v.text)}</p><ul class="points">${v.points.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>
  ${demos[v.id]}
</div></section>`;

/** One full-screen slide per game, in the game's own colours, with the game running in the middle. */
const slide = (g: Game) => `<li class="slide" id="play-${g.slug}" data-c="${g.color}" data-on="${g.ink}" ${colors(g)}><div class="wrap">
  <div class="words">
    ${g.logo ? `<h3>${art(g.logo, g.name, logoSizes[g.logo], 'class="logo" loading="lazy"')}</h3>` : `<h3>${esc(g.name)}</h3>`}
    <p class="lead">${esc(g.line)}</p>
    <p class="row"><a class="btn" href="/${g.slug}/">See the game</a>${isOut(g) ? "" : `<span class="tag">Coming soon</span>`}</p>
    ${isOut(g) ? `<p class="meta">Out now for ${where(g)}</p>` : ""}
  </div>
  <div class="device">${play(g)}</div>
  ${g.hero ? art(g.hero, "", heroSizes[g.hero], 'class="star" loading="lazy"') : art(`${g.slug}-icon`, "", [512, 512], 'class="star icon" loading="lazy"')}
</div></li>`;

const home: Page = {
  path: "/",
  title: "OXA | Websites, apps, automation and games",
  description: `OXA is a software studio. We build websites, apps and automations for other companies, and make mobile games of our own, including ${out.slice(0, 2).map((g) => g.name).join(" and ")}.`,
  attrs: 'class="home"',
  jsonLd: { "@context": "https://schema.org", "@type": "Organization", name: "OXA Developments", url: SITE, logo: `${SITE}/oxa-logo.png` },
  body: `<section class="open" data-bar="#ffc52e,#262826"><span class="spot" id="services"></span><div class="pin">
  <div class="view">
    <svg class="fallback" viewBox="${markBox}" aria-hidden="true">${markSvg}</svg>
    <canvas aria-hidden="true"></canvas>
    <div class="wrap"><div class="say-it">
      <h1>We build websites, apps and games</h1>
      <p class="lead">OXA is a software studio. We design, build and automate for other companies, and make mobile games of our own.</p>
      <p class="row"><a class="btn" href="#contact">Start a project</a><a class="btn line" href="#games">Play our games</a></p>
    </div></div>
  </div>
  <div class="intro"><div class="wrap">
    <h2>Everything you need to get online, get customers and get your time back</h2>
    <ul>${services.map((v) => `<li><a href="#${v.id}">${v.title}</a></li>`).join("")}</ul>
  </div></div>
</div></section>

<div class="stack">${services.map(service).join("")}</div>

<section class="games" id="games" data-bar="${out[0].color},${out[0].ink}" ${colors(out[0])}>
  <div class="wrap gtop"><h2>And we make our own games</h2><p>${Count(out.length)} out now${soon.length ? `, ${soon.length === 1 ? "one" : Count(soon.length).toLowerCase()} on the way` : ""}. <a href="/games/">See them all</a></p></div>
  <ul class="slides" tabindex="0" aria-label="Our games">${[...out, ...soon].map(slide).join("")}</ul>
  <div class="dock"><button type="button" data-go="-1" aria-label="Previous game"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4l-8 8 8 8"/></svg></button>
    <ul>${[...out, ...soon].map((g, i) => `<li><button type="button" data-slide="${i}" aria-label="${esc(g.name)}"${i === 0 ? ' aria-current="true"' : ""}>${art(`${g.slug}-icon`, "", [512, 512])}</button></li>`).join("")}</ul>
    <button type="button" data-go="1" aria-label="Next game"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4l8 8-8 8"/></svg></button></div>
</section>

<section class="band" id="clients" data-bar="#ffffff,#262826"><div class="wrap">
  <h2>What clients say</h2>
  <div class="quotes">${quotes.map(quote).join("")}</div>
  ${clients}
</div></section>

<section class="band contact" id="contact" data-bar="#ffc52e,#262826"><div class="wrap split">
  <div><h2>Let's build together</h2><p class="lead">A website, an app, an automation or a game. Tell us a little and we'll get back to you.</p></div>
  <form id="contact-form" novalidate>
    <label for="name">Name<input id="name" name="name" autocomplete="name" required></label>
    <label for="email">Email<input id="email" name="email" type="email" autocomplete="email" required></label>
    <label for="service">What is it about?<select id="service" name="service" required><option value="">Choose one</option><option>Website Development</option><option>App Development</option><option>Lead Handling</option><option>Custom Workflows</option><option>Our games</option><option>Something else</option></select></label>
    <label for="message">Message<textarea id="message" name="message" rows="5" required></textarea></label>
    <button class="btn" type="submit">Send message</button>
    <p role="status" id="form-status"></p>
    <noscript><p>The form needs JavaScript. You can also write to <a href="mailto:nick@oxadevelopments.com">nick@oxadevelopments.com</a>.</p></noscript>
  </form>
</div></section>`,
};

const gamesPage: Page = {
  path: "/games/",
  title: "Games | OXA",
  description: `All the games made by OXA: ${games.map((g) => g.name).join(", ")}.`,
  body: `<section class="head cast"><div class="wrap">
  <div class="words"><h1>Our games</h1>
  <p class="lead">Short levels, easy controls, free to play. Pick one and have a go.</p>
  <ul class="picks">${[...out, ...soon].map((g) => `<li><a href="/${g.slug}/">${art(`${g.slug}-icon`, g.name, [512, 512])}<span aria-hidden="true">${esc(g.name)}</span></a></li>`).join("")}</ul></div>
  <div class="crew">${art("gull", "", heroSizes.gull)}${art("tuck-cheer", "", heroSizes["tuck-cheer"])}${art("mabel-cheer", "", heroSizes["mabel-cheer"], 'fetchpriority="high"')}</div>
</div></section>
<section class="band first"><div class="wrap">
  <h2>Out now</h2>
  <ul class="tiles">${out.map(tile).join("")}</ul>
</div></section>
${soon.length ? `<section class="band tight"><div class="wrap">
  <h2>Coming soon</h2>
  <ul class="soons">${soon.map(soonTile).join("")}</ul>
</div></section>` : ""}`,
};

const gamePage = (g: Game): Page => {
  const others = [...out, ...soon].filter((o) => o !== g).slice(0, 4);
  const hero = `<div class="duo${g.hero ? "" : " iconic"}"><div class="device">${play(g)}</div>${
    g.hero ? art(g.hero, "", heroSizes[g.hero], 'class="figure" fetchpriority="high"') : art(`${g.slug}-icon`, "", [512, 512], 'class="figure icon" fetchpriority="high"')
  }</div>`;
  const legal = (g.legal ?? []).map((l) => `<a href="/${g.slug}/${l}.html">${{ support: "Support", privacy: "Privacy policy", terms: "Terms" }[l]}</a>`);
  return {
    path: `/${g.slug}/`,
    title: `${g.name} | ${/^[aeiou]/i.test(g.kind) ? "An" : "A"} ${g.kind.toLowerCase()} game by OXA`,
    description: `${g.line} ${g.price}`,
    image: `/art/${g.slug}-share.jpg`,
    attrs: `class="game" ${colors(g)}`,
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "MobileApplication",
      name: g.name,
      applicationCategory: "GameApplication",
      operatingSystem: [g.appStore && "iOS", g.googlePlay && "Android"].filter(Boolean).join(", ") || "iOS, Android",
      description: g.about,
      image: `${SITE}/art/${g.slug}-icon.webp`,
      author: { "@type": "Organization", name: "OXA Developments", url: SITE },
      ...(isOut(g) ? { sameAs: [g.appStore, g.googlePlay].filter(Boolean) } : {}),
      ...(isOut(g) && g.price.startsWith("Free") ? { offers: { "@type": "Offer", price: 0, priceCurrency: "USD" } } : {}),
    },
    body: `<section class="ghero"><div class="wrap">
  <div class="words">
    ${g.logo ? `<h1>${art(g.logo, g.name, logoSizes[g.logo], 'class="logo"')}</h1>` : `<h1>${esc(g.name)}</h1>`}
    <p class="lead">${esc(g.line)}</p>
    ${stores(g)}
    <p class="meta">${isOut(g) ? `For ${where(g)}. ` : ""}${esc(g.price)}</p>
  </div>
  ${hero}
</div></section>

<section class="shots" aria-label="Screenshots" tabindex="0"><ul>${Array.from({ length: g.shots }, (_, i) => `<li>${shot(g, i + 1, i < 3 ? 'decoding="async"' : "")}</li>`).join("")}</ul></section>

<section class="band"><div class="wrap split">
  <p class="about">${esc(g.about)}</p>
  <dl class="plain">${g.facts.map((f) => `<div><dt>${esc(f.title)}</dt><dd>${esc(f.text)}</dd></div>`).join("")}</dl>
</div>
<div class="wrap help"><p>${legal.length ? `Need a hand? ${legal.join("")}` : `Need a hand? <a href="/#contact">Write to us</a>`}</p></div></section>

<section class="band more"><div class="wrap">
  <h2>More games by OXA</h2>
  <ul class="icons">${others.map((o) => `<li><a href="/${o.slug}/">${art(`${o.slug}-icon`, "", [512, 512])}<b>${esc(o.name)}</b><span>${isOut(o) ? esc(o.kind) : "Coming soon"}</span></a></li>`).join("")}</ul>
</div></section>`,
  };
};

const notFound: Page = {
  path: "/404.html",
  title: "Page not found | OXA",
  description: "This page doesn't exist.",
  body: `<section class="head withart"><div class="wrap">
  <div><h1>This page burned in the oven</h1>
  <p class="lead">It doesn't exist, or it has moved. The games are still here.</p>
  <p class="row"><a class="btn" href="/games/">See the games</a></p></div>
  ${art("panic", "", [900, 921], "")}
</div></section>`,
};

const sitemap = (paths: string[]) =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${paths.map((p) => `  <url><loc>${SITE}${p}</loc></url>`).join("\n")}\n</urlset>\n`;

const all = [home, gamesPage, ...games.map(gamePage)];

export const pages = (): Record<string, string> =>
  Object.fromEntries([...all, notFound].map((p) => [p.path.endsWith("/") ? `${p.path.slice(1)}index.html` : p.path.slice(1), layout(p)]));

export const sitemapXml = () => sitemap(all.map((p) => p.path));
