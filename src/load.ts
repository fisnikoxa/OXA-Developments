// The loading screen: the OXA mark draws itself, then fills up as the 3D opening really loads.
// Its styles and its HTML are written into the page itself (see pages.ts), so it is there from the first moment.
const root = document.documentElement;
const clamp = (x: number) => Math.min(1, Math.max(0, x));

export const covered = () => root.classList.contains("loading");

export function loadingScreen(still: boolean) {
  const mark = document.querySelector<SVGSVGElement>(".load svg");
  const wave = mark?.querySelector("#wave");
  let goal = 0.1, level = 0, last = 0;
  let isFull = () => {};
  const full = new Promise<void>((r) => (isFull = r));
  if (!mark || !wave || !covered() || still) isFull();
  else {
    // Someone coming back from another page has already seen it, so it goes by faster. A refresh shows it in full.
    const type = (performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined)?.type;
    let seen = false;
    try { seen = sessionStorage.getItem("oxa") === "1" && type !== "reload"; sessionStorage.setItem("oxa", "1"); } catch { /* private window */ }
    const pace = seen ? 3 : 1.25;
    const fill = (ms: number) => {
      const dt = last ? Math.min(0.05, (ms - last) / 1000) : 0;
      last = ms;
      // The mark is drawn first, and the ink follows
      if (seen || performance.now() > 450) level = Math.min(goal, level + dt * pace);
      wave.setAttribute("transform", `translate(${(-(ms / 1100) % 1).toFixed(4)} ${(1.1 - level * 2.25).toFixed(4)})`);
      if (level >= 1 || !covered()) isFull();
      else requestAnimationFrame(fill);
    };
    requestAnimationFrame(fill);
  }
  return {
    mark,
    full,
    /** How much has loaded, from 0 to 1. */
    at(x: number) { goal = Math.max(goal, clamp(x)); },
    /** Takes the screen away. With `show`, the words and the header come in after it. */
    leave(show: boolean) {
      if (!covered()) return;
      if (show && !still) root.classList.add("arrive");
      root.classList.remove("loading");
    },
  };
}
