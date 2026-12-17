"use client";
import { useEffect, useRef } from "react";
import { qualityManager } from "@/lib/quality";
import Link from "next/link";
import type { Entry } from "@/lib/content";
import { clamp, number, pointList, smooth, titles } from "@/lib/flight";
import { social } from "@/lib/info";

import "./timeline.css";

type World = ReturnType<typeof import("./TimelineEnvironment").environment>;
export default function ProjectTimeline({ items }: { items: Entry[] }) {
  const root = useRef<HTMLElement>(null);
  const points = pointList(items.length);
  function jump(index: number) {
    const section = root.current!;
    const duration =
      section.offsetHeight - section.firstElementChild!.clientHeight;
    window.scrollTo({
      top:
        scrollY +
        section.getBoundingClientRect().top +
        points[index] * duration,
      behavior: "smooth",
    });
  }
  useEffect(() => {
    const section = root.current!;
    const ruler = section.querySelector<HTMLElement>(".marks")!,
      shade = section.querySelector<HTMLElement>(".shade")!;
    const pin = section.querySelector<HTMLElement>(".flightPin")!,
      canvas = section.querySelector("canvas")!;
    const marks = Array.from(
      section.querySelectorAll<HTMLButtonElement>(".marks button"),
    );
    const text = Array.from(
      section.querySelectorAll<HTMLElement>(".destination"),
    );
    const intro = section.querySelector<HTMLElement>(".bridgeTitle")!,
      outro = section.querySelector<HTMLElement>(".doorTitle")!;
    const points = pointList(items.length);
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    let world: World | undefined,
      near = false,
      loading = false,
      dead = false,
      failed = false,
      enabled = false,
      raf = 0;
    let current = -1;
    const quality = qualityManager(() => {
      world?.resize();
      weather?.enable(enabled);
      schedule();
    });
    let weather:
      ReturnType<typeof import("./Weather").startWeather> | undefined;
    let pending = false;
    function prepareWeather() {
      if (pending || weather || !enabled || scrollY < innerHeight * 0.12)
        return;
      pending = true;
      import("./Weather")
        .then(({ startWeather }) => {
          if (dead) return;
          weather = startWeather(
            section.querySelector<HTMLCanvasElement>(".weather")!,
            items.length,
            quality,
          );
          weather.enable(enabled);
          schedule();
        })
        .catch(() => {
          pending = false;
        });
    }
    function update() {
      raf = 0;
      const bounds = section.getBoundingClientRect(),
        duration = bounds.height - pin.clientHeight;
      const p = enabled ? clamp(-bounds.top / Math.max(1, duration)) : 0;
      if (enabled && p > 0 && p < 1) quality.sample(performance.now());
      prepareWeather();
      weather?.move(p, bounds.top, bounds.bottom, enabled, pin.clientHeight);
      if (!enabled || bounds.top > innerHeight + 80 || bounds.bottom < -80)
        return;
      ruler.style.setProperty("--p", String(p));
      shade.style.opacity = String(clamp((1 - p) * 14));
      world?.draw(p);
      const reveal = 1 - smooth(0.042, 0.104, p);
      intro.style.opacity = String(reveal);
      intro.style.transform = "translateY(" + -44 * (1 - reveal) + "px)";
      const end = smooth(0.938, 0.992, p);
      outro.style.opacity = String(end);
      outro.style.transform = "scale(" + (0.55 + end * 0.45) + ")";
      let next = -1;
      text.forEach((el, i) => {
        const delta = (p - points[i]) * Math.max(1, (points.length - 1) / 5),
          distance = Math.abs(delta);
        if (distance >= 0.059 && el.style.visibility === "hidden") return;
        const alpha = 1 - smooth(0.032, 0.058, distance);
        const heading = 1 - smooth(0.038, 0.059, distance);
        el.style.visibility = heading <= 0 ? "hidden" : "visible";
        el.style.opacity = String(heading);
        el.style.transform =
          "translateY(" +
          -delta * 530 +
          "px) scale(" +
          (1 + delta * 1.85) +
          ")";
        el.style.setProperty("--details", String(alpha));
        if (alpha > 0.25) next = i;
      });
      if (current !== next) {
        current = next;
        section.dataset.active = String(next);
        text.forEach((el, i) => {
          el.inert = next !== i;
          marks[i].setAttribute("aria-current", String(i === next));
        });
      }
    }
    function schedule() {
      if (!document.hidden && !raf) raf = requestAnimationFrame(update);
    }
    async function load() {
      if (!enabled || !near || loading || world || dead) return;
      loading = true;
      try {
        if (
          !canvas.getContext("webgl2", {
            alpha: false,
            antialias: false,
            powerPreference: "low-power",
          })
        ) {
          fallback();
          return;
        }
        const { environment } = await import("./TimelineEnvironment");
        if (dead || !enabled) return;
        world = environment(canvas, items, points, quality);
        update();
        section.classList.add("lit");
      } catch {
        if (!dead) fallback();
      } finally {
        loading = false;
      }
    }
    function fallback() {
      failed = true;
      configure();
    }
    function configure() {
      enabled =
        !failed &&
        getComputedStyle(section).getPropertyValue("--still").trim() !== "1" &&
        matchMedia("(min-height: 340px)").matches;
      section.classList.add("resolved");
      section.classList.toggle("flying", enabled);
      weather?.enable(enabled);
      if (enabled) {
        if (!world && near) void load();
      } else {
        world?.dispose();
        world = undefined;
        section.classList.remove("lit");
        current = -1;
        text.forEach((el) => {
          el.inert = false;
          el.removeAttribute("style");
        });
      }
      schedule();
    }
    function restore(p: number) {
      if (enabled && p > 0 && p < 1)
        window.scrollTo({
          top:
            scrollY +
            section.getBoundingClientRect().top +
            p * (section.offsetHeight - pin.clientHeight),
          behavior: "instant",
        });
    }
    function resize() {
      configure();
      world?.resize();
      restore(
        Number(
          section
            .querySelector<HTMLElement>(".marks")!
            .style.getPropertyValue("--p"),
        ),
      );
    }
    const obs = new IntersectionObserver(
      ([entry]) => {
        near = entry.isIntersecting;
        if (near) void load();
      },
      { rootMargin: "420px 0px" },
    );
    const prefs = new MutationObserver(configure);
    prefs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-motion"],
    });
    obs.observe(section);
    configure();
    const saved = history.state?.projectProgress;
    const backFrame = requestAnimationFrame(() => {
      if (typeof saved === "number") {
        restore(saved);
        history.replaceState({ ...history.state, projectProgress: null }, "");
      }
    });
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", schedule);
    window.addEventListener("pageshow", schedule);
    media.addEventListener("change", configure);
    canvas.addEventListener("webglcontextlost", fallback);
    return () => {
      dead = true;
      cancelAnimationFrame(backFrame);
      cancelAnimationFrame(raf);
      quality.dispose();
      weather?.stop();
      document.removeEventListener("visibilitychange", schedule);
      world?.dispose();
      obs.disconnect();
      prefs.disconnect();
      media.removeEventListener("change", configure);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pageshow", schedule);
      canvas.removeEventListener("webglcontextlost", fallback);
    };
  }, [items]);
  return (
    <section
      className="flight"
      id="projects"
      ref={root}
      aria-labelledby="projectTitle"
      style={
        { "--length": items.length * 110 + 120 + "svh" } as React.CSSProperties
      }
    >
      <div className="flightPin">
        <canvas className="rooms" aria-hidden="true" />
        <div className="shade" />
        <div className="marks" role="group" aria-label="Jump to project">
          {items.map((item, i) => (
            <button
              key={item.id}
              title={item.title}
              aria-label={"Jump to " + item.title}
              onClick={() => jump(i)}
              style={{ left: points[i] * 100 + "%" }}
            >
              {number(i + 1)}
            </button>
          ))}
        </div>
        <div className="bridgeTitle">
          <h2 id="projectTitle">Projects</h2>
          <p>
            From offline inspections to voice search.
            <br />
            Scroll through the projects.
          </p>
        </div>
        {items.map((item, i) => (
          <article className="destination" key={item.id}>
            <div className="counter">
              {number(i + 1)} / {number(items.length)}　{" "}
              {titles[item.id]?.[0] || item.category}
            </div>
            <h3>{item.title}</h3>
            <div className="projectDetails">
              <p>
                {titles[item.id]?.[1] || item.timelineCaption || item.summary}
              </p>
              <small>{item.tags.split(/,\s*/).slice(0, 4).join(" · ")}</small>
              <div>
                <Link
                  href={"/projects/" + item.id}
                  onNavigate={() => {
                    const section = root.current;
                    if (section?.classList.contains("flying"))
                      history.replaceState(
                        {
                          ...history.state,
                          projectProgress: Number(
                            section
                              .querySelector<HTMLElement>(".marks")!
                              .style.getPropertyValue("--p"),
                          ),
                        },
                        "",
                      );
                  }}
                >
                  View project ↗
                </Link>
                {item.repo && (
                  <a
                    target="_blank"
                    rel="noopener noreferrer"
                    href={social.github + "/" + item.repo}
                  >
                    GitHub ↗
                  </a>
                )}
              </div>
            </div>
          </article>
        ))}
        <div className="doorTitle" aria-hidden="true">
          <span>Behind the projects</span>
          <strong>My toolkit</strong>
        </div>
        <div className="wayOut">
          <Link href="/projects">All projects ↗</Link>
          <a href="#skills">Skip timeline ↓</a>
        </div>
      </div>
      <canvas className="weather" aria-hidden="true" />
    </section>
  );
}
