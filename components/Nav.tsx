"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  Sun,
  AudioLines,
  X,
  Sparkles,
  Search,
  Terminal,
  Pause,
  Play,
  Moon,
} from "lucide-react";
import { useRef, useState, useEffect } from "react";
import { links } from "@/lib/info";
import Corner from "./Corner";
import { VolumeX, Volume2, ArrowUp } from "lucide-react";
import dynamic from "next/dynamic";
const Tools = dynamic(() => import("./Tools"));
export default function Nav({ tagline }: { tagline: string }) {
  const destination = useRef<string | null>(null);
  function openPage(url: string) {
    return {
      scroll: false,
      onNavigate: () => {
        if (path === url) window.scrollTo({ top: 0, behavior: "instant" });
        else destination.current = url;
      },
    };
  }
  const path = usePathname(),
    home = path === "/",
    modal = useRef<HTMLDialogElement>(null),
    audio = useRef<AudioContext | null>(null);
  const [guide, setGuide] = useState(true),
    [quality, setQuality] = useState("auto");
  const [panel, open] = useState("Menu"),
    [sound, setSound] = useState(false),
    [light, setLight] = useState(false),
    [still, setStill] = useState(false);
  function show(p: string) {
    setGuide(document.documentElement.dataset.guide !== "off");
    setQuality(document.documentElement.dataset.quality || "auto");
    open(p);
    modal.current?.showModal();
  }
  function toggle(
    key: "theme" | "motion" | "guide" | "quality",
    value: string,
  ) {
    document.documentElement.dataset[key] = value;
    localStorage[key] = value;
    sync();
  }
  function sync() {
    const css = getComputedStyle(document.documentElement);
    setLight(css.colorScheme === "light");
    setStill(css.getPropertyValue("--still").trim() === "1");
    setSound(localStorage.sound === "on");
  }
  useEffect(() => {
    const initial = requestAnimationFrame(sync);
    const media = [
      "(prefers-reduced-motion: reduce)",
      "(prefers-color-scheme: light)",
    ].map((m) => matchMedia(m));
    media.forEach((m) => m.addEventListener("change", sync));
    function hot(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        show("Search");
      }
    }
    function click(e: MouseEvent) {
      if (
        !(e.target as Element).closest("button,a") ||
        localStorage.sound !== "on" ||
        !window.AudioContext
      )
        return;
      const ctx = (audio.current ??= new AudioContext()),
        o = ctx.createOscillator(),
        g = ctx.createGain();
      o.frequency.value = 660;
      g.gain.value = 0.035;
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.12);
      o.connect(g).connect(ctx.destination);
      o.start();
      o.stop(ctx.currentTime + 0.13);
    }
    function move(e: PointerEvent) {
      const target = (e.target as Element).closest("a,button");
      const ring = document.querySelector<HTMLElement>(".cursor");
      if (!ring) return;
      ring.style.opacity = "1";
      ring.style.transform =
        "translate(" + e.clientX + "px," + e.clientY + "px)";
      ring.classList.toggle("over", !!target);
      if (target?.matches(".btn")) {
        const box = target.getBoundingClientRect();
        (target as HTMLElement).style.translate =
          (e.clientX - box.left - box.width / 2) * 0.055 +
          "px " +
          (e.clientY - box.top - box.height / 2) * 0.1 +
          "px";
      }
    }
    function reset(e: PointerEvent) {
      const btn = (e.target as Element).closest<HTMLElement>(".btn");
      if (btn) btn.style.translate = "";
    }
    function scroll() {
      document.body.classList.toggle("scrolled", scrollY > 40);
      if (location.pathname === "/") return;
      document
        .querySelector("header")
        ?.style.setProperty(
          "--progress",
          String(
            scrollY / Math.max(1, document.body.scrollHeight - innerHeight),
          ),
        );
    }
    scroll();
    window.addEventListener("keydown", hot);
    window.addEventListener("click", click);
    window.addEventListener("scroll", scroll);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerout", reset);
    return () => {
      cancelAnimationFrame(initial);
      media.forEach((m) => m.removeEventListener("change", sync));
      window.removeEventListener("keydown", hot);
      window.removeEventListener("click", click);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerout", reset);
    };
  }, []);
  useEffect(() => {
    modal.current?.close();
    if (destination.current === path)
      window.scrollTo({ top: 0, behavior: "instant" });
    destination.current = null;
    if (path !== "/admin") navigator.sendBeacon("/api/visit", path);
    const observer = new IntersectionObserver((entries) =>
      entries.forEach(({ isIntersecting, target }) => {
        if (isIntersecting) {
          target.classList.add("shown");
          observer.unobserve(target);
        }
      }),
    );
    const timer = setTimeout(
      () =>
        document
          .querySelectorAll(".chapter")
          .forEach((el) => observer.observe(el)),
      80,
    );
    return () => {
      clearTimeout(timer);
      observer.disconnect();
    };
  }, [path]);
  return (
    <>
      {home ? (
        <>
          <Corner open={() => show("Menu")} tagline={tagline} />
          <button
            className="posterSound"
            title="Toggle sound"
            aria-pressed={sound}
            onClick={() => {
              localStorage.sound = sound ? "off" : "on";
              setSound(!sound);
            }}
          >
            {sound ? <Volume2 /> : <VolumeX />}
          </button>
          <a className="backTop" href="#main" aria-label="Back to top">
            <ArrowUp />
          </a>
        </>
      ) : (
        <>
          <header>
            <Link
              href="/"
              className="logo"
              {...openPage("/")}
              aria-label="MBP /// Mayank Bhaskar Pathak home"
              onDoubleClick={() => show("Terminal")}
            >
              MBP<span>{"///"}</span>
            </Link>
            <nav>
              {Object.entries(links)
                .slice(0, 5)
                .map(([name, url]) => (
                  <Link
                    key={url}
                    aria-current={path === url ? "page" : undefined}
                    href={url}
                    {...openPage(url)}
                  >
                    {name}
                  </Link>
                ))}
            </nav>
            <div className="controls">
              <button
                title="Toggle sound"
                aria-pressed={sound}
                onClick={() => {
                  localStorage.sound = sound ? "off" : "on";
                  setSound(!sound);
                }}
              >
                <AudioLines /> <small>{sound ? "ON" : "OFF"}</small>
              </button>
              <button
                title="Toggle theme"
                onClick={() => toggle("theme", light ? "dark" : "light")}
              >
                {light ? <Moon /> : <Sun />}
              </button>
              <button title="Open menu" onClick={() => show("Menu")}>
                <Menu />
              </button>
            </div>
          </header>
          <button
            className="ask"
            onClick={() => show("Ask Mayank AI")}
            aria-label="Ask Mayank AI"
          >
            <Sparkles /> <span>Ask Mayank AI</span>
          </button>
          <div className="cursor" />
        </>
      )}
      <dialog
        ref={modal}
        onClick={(e) => {
          if (e.target === modal.current || (e.target as Element).closest("a"))
            modal.current?.close();
        }}
        aria-label={panel}
      >
        <div className="modal">
          <div className="spread">
            <h2>{panel}</h2>
            <button title="Close" onClick={() => modal.current?.close()}>
              <X />
            </button>
          </div>
          {panel === "Menu" ? (
            <>
              <div className="menu">
                {Object.entries(links).map(([k, v]) => (
                  <Link key={k} href={v} {...openPage(v)}>
                    {k}
                  </Link>
                ))}
              </div>
              <div className="actions">
                {home && (
                  <>
                    <button onClick={() => show("Ask Mayank AI")}>
                      <Sparkles />
                      Ask Mayank AI
                    </button>
                    <button
                      title="Toggle theme"
                      onClick={() => toggle("theme", light ? "dark" : "light")}
                    >
                      {light ? <Moon /> : <Sun />} Inner page theme
                    </button>
                  </>
                )}
                <button onClick={() => show("Search")}>
                  <Search /> Search · Ctrl K
                </button>
                <button onClick={() => show("Terminal")}>
                  <Terminal /> Terminal
                </button>
                <button
                  aria-pressed={guide}
                  onClick={() => {
                    toggle("guide", guide ? "off" : "on");
                    setGuide(!guide);
                  }}
                >
                  Character guide · {guide ? "On" : "Off"}
                </button>
                <label>
                  Animation quality{" "}
                  <select
                    value={quality}
                    onChange={(e) => {
                      toggle("quality", e.target.value);
                      setQuality(e.target.value);
                    }}
                  >
                    <option value="auto">Automatic</option>
                    <option value="high">High</option>
                    <option value="balanced">Balanced</option>
                    <option value="lite">Lite</option>
                  </select>
                </label>
                <button onClick={() => toggle("motion", still ? "on" : "off")}>
                  {still ? <Play /> : <Pause />} {still ? "Enable" : "Reduce"}{" "}
                  motion
                </button>
              </div>
            </>
          ) : (
            <Tools
              key={panel}
              panel={panel}
              theme={() => toggle("theme", light ? "dark" : "light")}
            />
          )}
        </div>
      </dialog>
    </>
  );
}
