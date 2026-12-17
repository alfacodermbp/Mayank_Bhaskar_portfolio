"use client";
import { Threads } from "@/components/Hero";
import { usePathname } from "next/navigation";
import { useRef, useEffect } from "react";
export default function Template({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current?.querySelector(".page")) return;
    let clean = () => {};
    let active = true;
    if (
      getComputedStyle(document.documentElement)
        .getPropertyValue("--still")
        .trim() !== "1"
    )
      import("gsap").then(({ gsap }) => {
        if (!active) return;
        const ctx = gsap.context(() => {
          const timeline = gsap.timeline();
          timeline
            .from(".page h1", {
              y: 24,
              opacity: 0.25,
              duration: 0.48,
              ease: "power3.out",
            })
            .from(".page>.eyebrow", { opacity: 0, duration: 0.3 }, 0);
        }, ref);
        clean = () => ctx.revert();
      });
    return () => {
      active = false;
      clean();
    };
  }, []);
  return (
    <div ref={ref}>
      {path !== "/" && (
        <div className="pageThreads" aria-hidden="true">
          <Threads />
        </div>
      )}
      {children}
    </div>
  );
}
