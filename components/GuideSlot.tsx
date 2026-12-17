"use client";
import { useEffect, useState } from "react";
import type Guide from "./Guide";
export default function GuideSlot({ route }: { route: string }) {
  const [View, show] = useState<typeof Guide | null>(null);
  useEffect(() => {
    let live = true;
    function load() {
      if (
        !live ||
        document.documentElement.dataset.guide === "off" ||
        getComputedStyle(document.documentElement)
          .getPropertyValue("--still")
          .trim() === "1" ||
        matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        return;
      import("./Guide")
        .then((m) => {
          if (live) show(() => m.default);
        })
        .catch(() => {});
    }
    const timer = setTimeout(load, 280);
    const prefs = new MutationObserver(load);
    prefs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-guide", "data-motion"],
    });
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    mq.addEventListener("change", load);
    return () => {
      live = false;
      clearTimeout(timer);
      prefs.disconnect();
      mq.removeEventListener("change", load);
    };
  }, []);
  return View ? <View key={route} route={route} /> : null;
}
