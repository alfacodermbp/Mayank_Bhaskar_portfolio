"use client";
import Link from "next/link";
import { FileText } from "lucide-react";
import { useEffect, useRef } from "react";

export function Threads() {
  return (
    <svg
      aria-hidden="true"
      className="threads"
      viewBox="0 0 1280 576"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
    >
      <path d="M-240 272 C90 22 165 399 384 150 S692 390 429 279 C214 185 634 -22 721 149 S393 368 470 112" />
      <path d="M635 -103 C796 42 532 167 730 191 S744 44 750 -4 C758 -116 822 283 973 143 S1322 108 1440 255" />
      <path d="M-170 662 Q-52 493 92 560 C335 659 312 322 510 437 S324 608 418 461 Q455 412 566 384" />
      <path d="M876 610 C591 478 922 330 1035 439 S1150 118 1292 247 S1495 422 1326 488 S1127 350 977 520 Q922 578 849 610" />
    </svg>
  );
}

function Name() {
  return (
    <h1 aria-label="Mayank Bhaskar Pathak">
      <svg
        role="img"
        aria-label="Mayank"
        viewBox="0 0 906 166"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="sunset" x2="0" y2="1">
            <stop stopColor="#f8c032" />
            <stop offset=".48" stopColor="#ed711b" />
            <stop offset="1" stopColor="#b60c2e" />
          </linearGradient>
          <path
            id="letterA"
            fillRule="evenodd"
            d="M0 165 56 1H102L160 165H118L109 135H50L41 165ZM60 102H99L79 40Z"
          />
        </defs>
        <g fill="url(#sunset)">
          <path d="M1 165V1H51L87 96 123 1H173V165H135V61L98 156H75L39 61V165Z" />
          <use href="#letterA" x="176" />
          <path d="M304 1H349L382 65 416 1H460L402 102V165H362V102Z" />
          <use href="#letterA" x="428" />
          <path d="M592 165V1H632L701 104V1H740V165H700L631 63V165Z" />
          <path d="M754 165V1H793V70L855 1H903L836 74 905 165H856L809 101 793 119V165Z" />
        </g>
      </svg>
    </h1>
  );
}

function Tapes() {
  return (
    <div className="tapes" aria-hidden="true">
      {[
        "AI & ML　 •　 FULL STACK DEVELOPMENT　 •　 TECH CURIOUS GUY　 •　 ",
        "MAYANK BHASKAR PATHAK　 •　 BHILAI, INDIA　 •　 B.TECH 2025–29　 •　 ",
      ].map((text) => (
        <div key={text}>
          {[0, 1, 2, 3, 4, 5].map((n) => (
            <span key={n}>{text}</span>
          ))}
        </div>
      ))}
    </div>
  );
}

export default function Hero() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current!;
    let frame = 0;
    function render() {
      frame = 0;
      const amount = Math.max(
        0,
        Math.min(
          1,
          -el.getBoundingClientRect().top /
            Math.max(
              1,
              el.offsetHeight - el.querySelector("section")!.clientHeight,
            ),
        ),
      );
      el.style.setProperty("--travel", String(amount));
    }
    function update() {
      if (
        scrollY > innerHeight * 4 &&
        el.style.getPropertyValue("--travel") === "1"
      )
        return;
      if (!frame) frame = requestAnimationFrame(render);
    }
    render();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return (
    <div className="opening" ref={root}>
      <section className="poster" aria-label="Introduction">
        <div className="parchment">
          <Threads />
          <Tapes />
        </div>
        <div className="mast">
          <Name />
          <div className="subline">
            <span>AI & ML Engineering</span>
            <Link href="/resume" className="resumeButton">
              <FileText fill="white" stroke="#3165f3" strokeWidth={1.1} />
              View Resume
            </Link>
            <span>Full Stack Developer</span>
          </div>
        </div>
        <div className="actor">
          <img
            src="/adventurer.webp"
            srcSet="/adventurer-small.webp 402w, /adventurer.webp 686w"
            sizes="(max-width:740px) 21svh, (max-device-width:740px) and (max-resolution:2dppx) 180px, 34svh"
            width={686}
            height={1024}
            alt="Anime adventurer wearing a golden cape and red scarf"
            fetchPriority="high"
          />
        </div>
        <div className="ground">
          <div className="study">
            <p>
              Computer Science and Engineering
              <br />
              Rungta International Skills University.
            </p>
            <Link href="/experience">
              Academic session<strong>2025 — 2029</strong>
            </Link>
          </div>
          <Link className="enterWork" href="/projects">
            <span>Projects · Case studies</span>
            <strong>Explore My Work</strong>
          </Link>
        </div>
      </section>
    </div>
  );
}
