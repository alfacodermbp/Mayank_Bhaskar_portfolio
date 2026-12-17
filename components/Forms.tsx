"use client";
import Link from "next/link";
import { useEffect, useState, useRef } from "react";
import { social } from "@/lib/info";
import { Entry } from "@/lib/content";
import { ArrowLeft, ArrowRight, X, Copy } from "lucide-react";
export function Contact() {
  const [status, set] = useState(""),
    [copied, copy] = useState(false);
  return (
    <div className="split">
      <div>
        <a className="email" href={"mailto:" + social.email}>
          {social.email}
        </a>{" "}
        <button
          title="Copy email"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(social.email);
              copy(true);
            } catch {
              set("Select the email address to copy it.");
            }
          }}
        >
          {copied ? "Copied" : <Copy />}
        </button>
        <p>
          <a href={social.github}>GitHub ↗</a>　
          <a href={social.instagram}>Instagram ↗</a>　
          <a href={social.linkedin}>LinkedIn ↗</a>　
          <Link href="/resume">Resume ↗</Link>
        </p>
      </div>
      <form
        onSubmit={async (e) => {
          e.preventDefault();
          const f = e.currentTarget;
          set("Sending…");
          try {
            const res = await fetch("/api/contact", {
              method: "POST",
              body: JSON.stringify(Object.fromEntries(new FormData(f))),
            });
            const data = await res.json();
            set(data.message);
            if (res.ok) f.reset();
          } catch {
            set("Could not submit. Please try again or email me.");
          }
        }}
      >
        {[
          "Name",
          "Email",
          "Organisation",
          "Opportunity type",
          "Subject",
          "Message",
        ].map((k) => (
          <label key={k}>
            {k}
            {["Organisation", "Opportunity type"].includes(k)
              ? " (optional)"
              : ""}
            {k === "Message" ? (
              <textarea
                required
                name="message"
                minLength={10}
                maxLength={3000}
                rows={4}
              />
            ) : (
              <input
                type={k === "Email" ? "email" : "text"}
                name={k.toLowerCase().split(" ")[0]}
                maxLength={k === "Email" ? 254 : 120}
                required={!["Organisation", "Opportunity type"].includes(k)}
              />
            )}
          </label>
        ))}
        <input hidden name="website" autoComplete="off" />
        <button className="btn primary" disabled={status === "Sending…"}>
          Send message ↗
        </button>
        <div role="status">{status}</div>
      </form>
    </div>
  );
}
export function Gallery({ items }: { items: Entry[] }) {
  const dialog = useRef<HTMLDialogElement>(null),
    start = useRef(0),
    [filter, set] = useState("All"),
    [i, pick] = useState(0);
  const visible = items.filter(
    (e) => filter === "All" || e.category === filter,
  );
  const move = (d: number) => pick((i + d + visible.length) % visible.length);
  if (!items.length) return null;
  return (
    <>
      <div className="actions filters">
        {["All", ...new Set(items.map((e) => e.category).filter(Boolean))].map(
          (f) => (
            <button
              key={f}
              aria-pressed={filter === f}
              onClick={() => {
                pick(0);
                set(f);
              }}
            >
              {f}
            </button>
          ),
        )}
      </div>
      <div className="gallery">
        {visible.map((e, j) => (
          <button
            key={e.id}
            onClick={() => {
              pick(j);
              dialog.current?.showModal();
            }}
          >
            <img loading="lazy" src={e.image} alt={e.title} />
          </button>
        ))}
      </div>
      <dialog
        className="preview"
        ref={dialog}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") move(1);
          if (e.key === "ArrowLeft") move(-1);
        }}
        onTouchStart={(e) => (start.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          const d = start.current - e.changedTouches[0].clientX;
          if (Math.abs(d) > 40) move(Math.sign(d));
        }}
      >
        <div className="spread">
          <button title="Previous" onClick={() => move(-1)}>
            <ArrowLeft />
          </button>
          {visible[i]?.title}
          <button title="Next" onClick={() => move(1)}>
            <ArrowRight />
          </button>
          <button title="Close preview" onClick={() => dialog.current?.close()}>
            <X />
          </button>
        </div>
        <img src={visible[i]?.image} alt={visible[i]?.title} />
        <p>{visible[i]?.summary}</p>
      </dialog>
    </>
  );
}
type Activity = {
  count: number;
  stars: number;
  languages: string[];
  recent: string[];
  days?: number[];
  leetcode?: number;
};
export function Stats() {
  const [data, set] = useState<Activity>();
  const anchor = useRef<HTMLAnchorElement>(null);
  useEffect(() => {
    const controller = new AbortController();
    const observe = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observe.disconnect();
        fetch("/api/github", { signal: controller.signal })
          .then((r) => (r.ok ? r.json() : undefined))
          .then(set)
          .catch(() => {});
      },
      { rootMargin: "900px 0px" },
    );
    observe.observe(anchor.current!);
    return () => {
      observe.disconnect();
      controller.abort();
    };
  }, []);
  return (
    <>
      {data && (
        <>
          <h3>
            {data.count} public repositories · {data.stars} stars
          </h3>
          <p>{data.languages.join(" · ")}</p>
          {data.days && (
            <div className="calendar" aria-label="GitHub contributions by day">
              {data.days.map((n, i) => (
                <i
                  key={i}
                  title={n + " contributions"}
                  style={{ opacity: n ? Math.min(1, 0.35 + n * 0.12) : 0.1 }}
                />
              ))}
            </div>
          )}
          <p>Recently updated</p>
          {data.recent.map((n) => (
            <p key={n}>
              <a href={social.github + "/" + n}>{n} ↗</a>
            </p>
          ))}
          {data.leetcode !== undefined && (
            <p>{data.leetcode} LeetCode problems solved</p>
          )}
        </>
      )}
      <a ref={anchor} className="btn" href={social.github}>
        GitHub · alfacodermbp ↗
      </a>
    </>
  );
}
export function Print() {
  return (
    <button className="btn" onClick={() => window.print()}>
      Print resume
    </button>
  );
}
