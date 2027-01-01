# oxadevelopments.com

Plain HTML pages written by Vite. No framework.

- `npm install`, then `npm run dev` to see the site at http://localhost:8080
- `npm run build` writes the finished site to `dist`

## New games add themselves

A few times a day GitHub runs `scripts/new-games.mjs`. It looks at OXA's App Store page and adds what is new:
a page for a new game, made from its App Store text and pictures, or the store link for a "Coming soon" game.
It finds Google Play versions too, as long as the package name is the same as on the App Store.
To run it right away: GitHub, Actions, New games, Run workflow. What it added is in `src/auto.json`.

## Privacy, support and terms for new games

`public/games/` has one shared page of each, for any OXA game made from the template:
`oxadevelopments.com/games/privacy.html`, `/games/support.html` and `/games/terms.html`.
A game that handles data in another way needs its own pages in `public/<game>/`.

## Add or change a game by hand

Everything about a game is one entry in `src/games.ts`. Put its pictures in `public/art`:

| File | What |
|---|---|
| `<slug>-icon.webp` | App icon, 512 x 512 |
| `<slug>-1.webp` and up | Screenshots, 640 wide |
| `<slug>-wide.webp` | Banner, 1024 x 500 (only needed while it's "Coming soon") |
| `<slug>-share.jpg` | Picture for shared links, 1200 x 630 |

Gameplay goes in `public/video`: `<slug>.mp4` (480 x 1040, about 12 seconds, no sound, under 1 MB) and `<slug>.webp`, one still from it.
It plays in the phones on the home page, the games page and the game's own page.

When a game is released, add its `appStore` or `googlePlay` link. It then moves from "Coming soon" to "Out now" by itself.
Social media links go in `socials`, at the bottom of the same file.

## Don't break

- `public/app-ads.txt`: AdMob and Unity Ads read it.
- `public/<game>/privacy.html`, `support.html` and `terms.html`: the stores and the games link to them.

Page texts and templates are in `src/pages.ts`, the look is in `src/style.css`, the service demos are in `src/main.ts`
and the 3D opening is in `src/scene.ts` (`src/mark.json` is the outline of the OXA mark). The loading screen before it is in
`src/load.ts`, with its HTML and styles in `src/pages.ts`.
