// Every game on the website. To add one: put its pictures in public/art and add an entry here.
// The home page, the games page, the footer, the sitemap and the game's own page follow from it.

import auto from "./auto.json";

export interface Game {
  /** The address: oxadevelopments.com/<slug>/ */
  slug: string;
  name: string;
  /** One line, used on tiles and in search results. */
  line: string;
  /** Two or three sentences for the game's own page. */
  about: string;
  kind: string;
  facts: { title: string; text: string }[];
  /** What it costs, in one honest line. */
  price: string;
  /** Leave both out while the game isn't released: it then shows as "Coming soon". */
  appStore?: string;
  googlePlay?: string;
  /** The game's own colours. `ink` is the text colour on `color`. */
  color: string;
  ink: string;
  /** A cut-out character or object from public/art. Without one, the icon is used. */
  hero?: string;
  /** Title lettering from public/art. Without it, the name is set as text. */
  logo?: string;
  /** How many screenshots there are: public/art/<slug>-1.webp and up. */
  shots: number;
  /** The screenshot that sells it best on a tile. */
  tileShot: number;
  /** False when there is no gameplay video in public/video. The first screenshot is shown instead. */
  video?: boolean;
  /** True when public/<slug>/ holds support, privacy and terms pages. */
  legal?: ("support" | "privacy" | "terms")[];
}

const written: Game[] = [
  {
    slug: "golden-crust",
    name: "Golden Crust",
    kind: "Puzzle",
    line: "Run a seaside bakery where every move bakes the whole oven.",
    about:
      "Put the dough in, watch the crust turn golden and take it out at just the right moment. Every move bakes everything in the oven by one step, so two pies turning golden at once is a problem only a clever baker can solve.",
    facts: [
      { title: "No rush", text: "The oven only moves when you do. Think for as long as you like." },
      { title: "60 orders", text: "From gentle first bakes to real brain teasers, with hot shelves, a conveyor belt and big pies along the way." },
      { title: "Your shop, your style", text: "Choose the awnings, signs, doors and flowers, and fill a book with 24 recipes." },
    ],
    price: "Free to play, with ads and optional purchases.",
    appStore: "https://apps.apple.com/app/golden-crust/id6851435157",
    color: "#0F7A5F",
    ink: "#FFFFFF",
    hero: "gull",
    logo: "golden-crust-logo",
    shots: 6,
    tileShot: 1,
    legal: ["support", "privacy", "terms"],
  },
  {
    slug: "neonbeam",
    name: "Neonbeam",
    kind: "Puzzle",
    line: "Set up one move, press start and watch the whole board light up.",
    about:
      "Every level is a small board of light. Turn and shift the pieces, press start and watch one wave of energy run across the board by itself. Light every crystal to win.",
    facts: [
      { title: "One move changes everything", text: "A lit crystal turns the pieces next to it, so a small change can set off a long chain." },
      { title: "Watch it again", text: "Replay your winning reaction with a moving camera and slow motion." },
      { title: "Calm by design", text: "No forced ads, no account, and it plays offline." },
    ],
    price: "Free to play, with optional ads and purchases.",
    appStore: "https://apps.apple.com/app/neonbeam/id6849798814",
    color: "#2A1470",
    ink: "#FFFFFF",
    shots: 6,
    tileShot: 1,
  },
  {
    slug: "powder-dash",
    name: "Powder Dash",
    kind: "Endless runner",
    line: "Outrun an avalanche on a snowboard. See how far down you get.",
    about:
      "Carve through pine forests, frozen lakes, rocky ridges, blizzards and night descents while an avalanche chases you down the slope. Every run is different, and every metre counts.",
    facts: [
      { title: "Two thumbs", text: "Hold a side to carve, hold both to tuck and go faster, and tap in the air to spin." },
      { title: "Seven places", text: "Each has its own weather, light and terrain, and the speed keeps rising." },
      { title: "Nothing to buy", text: "Every jacket, helmet and board is earned by riding." },
    ],
    price: "Free, with a few ads between runs. No purchases.",
    appStore: "https://apps.apple.com/app/powder-dash/id6844615069",
    color: "#8CC8F5",
    ink: "#10283F",
    shots: 6,
    tileShot: 1,
  },
  {
    slug: "blacktop-rush",
    name: "Blacktop Rush",
    kind: "Simulation",
    line: "Wash it, dry it, seal it. Then winter comes and you plow it.",
    about:
      "Some jobs are just satisfying, and this is two of them. In summer you strip years of grime off a driveway and roll on fresh black sealcoat. In winter you shove heavy snow, melt the ice and salt the lot.",
    facts: [
      { title: "Tools with weight", text: "Snow heaps, cracks and slides, and sealcoat spreads like the real thing." },
      { title: "48 homes", text: "Eight towns of driveways, then streets without end." },
      { title: "Beat the storm", text: "Finish before the rain arrives, and keep the neighbourhood cat off your fresh work." },
    ],
    price: "Free, with ads. No purchases and no account.",
    appStore: "https://apps.apple.com/app/blacktop-rush-driveway-seal/id6831695677",
    googlePlay: "https://play.google.com/store/apps/details?id=com.oxadevelopments.blacktoprush",
    color: "#F2B41B",
    ink: "#1C1C1A",
    shots: 6,
    tileShot: 2,
  },
  {
    slug: "rocket-stuffers",
    name: "Rocket Stuffers",
    kind: "Puzzle",
    line: "Tap floating cargo into rockets, and flip gravity when you're stuck.",
    about:
      "Somebody forgot to tie down the cargo. Rubber ducks, donuts, trumpets and toy robots are floating all over the station. Tap three of a kind into the rocket that wants them and off it goes.",
    facts: [
      { title: "Flip the gravity", text: "The whole pile falls up, and suddenly the bottom is the top." },
      { title: "100 missions", text: "Ten toy planets, with a new machine every ten missions." },
      { title: "Meet Tuck", text: "A hamster runs the place, mostly on snacks. 24 little aliens are hiding in the luggage." },
    ],
    price: "Free to play, with ads and optional purchases.",
    color: "#2257E0",
    ink: "#FFFFFF",
    hero: "tuck-cheer",
    logo: "rocket-stuffers-logo",
    shots: 6,
    tileShot: 1,
    legal: ["support", "privacy", "terms"],
  },
  {
    slug: "hop-on-hippo",
    name: "Hop On, Hippo!",
    kind: "Puzzle",
    line: "Untangle the bus lot and get every clay animal on board.",
    about:
      "Mabel the hippo has a bus to run. The lot is a tangle, the queue goes round the block, and the elephant needs two seats. Tap a bus to drive it out, fill it with animals of its own colour and send it off.",
    facts: [
      { title: "Made of clay", text: "Every animal, bus and lamp post is shaped like real clay, thumbprints included." },
      { title: "80 levels", text: "Four places to visit: Marigold Square, Pebble Beach, Lantern Market and Snowbell Pass." },
      { title: "Your own bus", text: "Paint it, choose a horn and put a rubber duck on the roof." },
    ],
    price: "Free to play, with ads and optional purchases.",
    color: "#FF6B57",
    ink: "#22180F",
    hero: "mabel-cheer",
    logo: "hop-on-hippo-logo",
    shots: 6,
    tileShot: 2,
    legal: ["support", "privacy", "terms"],
  },
  {
    slug: "pipe-garden",
    name: "Pipe Garden",
    kind: "Puzzle",
    line: "Turn the pipes, bring the water and make the garden bloom.",
    about:
      "Every plant in the garden is thirsty, and every pipe is pointing the wrong way. Tap a pipe to turn it, connect the spring to the plants and watch the flowers burst open.",
    facts: [
      { title: "Always something new", text: "Locked pipes, coloured water that mustn't mix, bridges, frozen pipes and cacti that hate getting wet." },
      { title: "As hard as you want", text: "Take your time, or go for limited moves, the clock and the Impossible levels." },
      { title: "A new puzzle every day", text: "And three stars for solving any level in as few moves as you can." },
    ],
    price: "Free to play, with ads and optional purchases.",
    color: "#2F7D32",
    ink: "#FFFFFF",
    shots: 6,
    tileShot: 1,
    legal: ["support", "privacy"],
  },
];

// Store links and games that were found in the App Store by scripts/new-games.mjs.
// To improve a game it added, move its entry from auto.json to the list above and edit it there.
const links = auto.links as Record<string, Pick<Game, "appStore" | "googlePlay">>;
const added = auto.games as Game[];
export const games: Game[] = [...written.map((g) => ({ ...links[g.slug], ...g })), ...added.filter((a) => !written.some((g) => g.slug === a.slug))];

export const isOut = (g: Game) => Boolean(g.appStore || g.googlePlay);
export const out = games.filter(isOut);
export const soon = games.filter((g) => !isOut(g));

/** Shown in the footer and on the games page as soon as there is one. */
export const socials: { name: string; url: string }[] = [
  { name: "TikTok", url: "https://www.tiktok.com/@oxadevelopmentsgaming" },
  { name: "Instagram", url: "https://www.instagram.com/oxadevelopmentsgaming/" },
  { name: "YouTube", url: "https://www.youtube.com/@oxadevelopments" },
  { name: "X", url: "https://x.com/oxadevelopments" },
];
