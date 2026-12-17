export type Preference = "auto" | "high" | "balanced" | "lite";
export const profiles = [
  { name: "lite", rate: 30, ratio: 0.75, pixels: 620000, particles: 0.18 },
  { name: "balanced", rate: 45, ratio: 1, pixels: 1300000, particles: 0.45 },
  { name: "high", rate: 60, ratio: 1.5, pixels: 3840 * 2160, particles: 0.8 },
  { name: "ultra", rate: 60, ratio: 2, pixels: 3840 * 2160, particles: 1 },
] as const;
export function qualityManager(change: () => void) {
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  const cores = nav.hardwareConcurrency || 4,
    ram = nav.deviceMemory ?? 4;
  const limited = nav.connection?.saveData || ram <= 2 || cores <= 2;
  const cap = limited
    ? 0
    : ram < 4 || cores < 4
      ? 1
      : cores >= 8 && ram >= 8
        ? 3
        : 2;
  let level = 0,
    ceiling = 0,
    last = 0,
    elapsed = 0,
    n = 0,
    slow = 0,
    cool = 0;
  function reset() {
    const pref = document.documentElement.dataset.quality;
    ceiling =
      pref === "lite" ? 0 : pref === "balanced" ? 1 : pref === "high" ? 2 : cap;
    level = Math.min(ceiling, innerWidth * innerHeight > 3000000 ? 2 : 1);
    if (pref === "high") level = 2;
    last = elapsed = n = slow = cool = 0;
  }
  reset();
  const observer = new MutationObserver(() => {
    reset();
    change();
  });
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-quality"],
  });
  return {
    get profile() {
      return profiles[level];
    },
    sample(now: number) {
      const dt = now - last;
      last = now;
      if (now < cool || dt <= 0 || dt > 180 || document.hidden) return;
      elapsed += dt;
      n++;
      if (dt > 34) slow++;
      if (elapsed < 1200) return;
      const next =
        elapsed / n > 32 || slow / n > 0.24
          ? Math.max(0, level - 1)
          : elapsed / n < 19 && slow / n < 0.04
            ? Math.min(ceiling, level + 1)
            : level;
      elapsed = n = slow = 0;
      if (level !== next) {
        level = next;
        cool = now + 4500;
        change();
      }
    },
    dispose() {
      observer.disconnect();
    },
  };
}
export type Quality = ReturnType<typeof qualityManager>;
