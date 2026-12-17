"use client";
import { useEffect, useState } from "react";
import { links, social } from "@/lib/info";
import Link from "next/link";
type Hit = { title: string; url: string; text?: string };
type Reply = { answer: string; source: string; links: Hit[] };
const commands = {
  about: "/about",
  skills: "/skills",
  projects: "/projects",
  experience: "/experience",
  education: "/experience",
  research: "/research",
  achievements: "/achievements",
  instagram: social.instagram,
  github: social.github,
  linkedin: social.linkedin,
  resume: "/resume",
  contact: "/contact",
};
export default function Tools({
  panel,
  theme,
}: {
  panel: string;
  theme: () => void;
}) {
  const [q, set] = useState(""),
    [docs, load] = useState<Hit[]>([]),
    [history, add] = useState<Reply[]>([]),
    [busy, wait] = useState(false);
  const search = panel === "Search",
    term = panel === "Terminal";
  useEffect(() => {
    if (search)
      fetch("/api/search")
        .then((r) => r.json())
        .then(load)
        .catch(() =>
          load(Object.entries(links).map(([title, url]) => ({ title, url }))),
        );
  }, [search]);
  const matches = docs
    .filter((e) =>
      (e.title + " " + (e.text || ""))
        .toLowerCase()
        .includes(q.trim().toLowerCase()),
    )
    .slice(0, 12);
  async function submit(value: string) {
    const v = value.trim();
    if (!v || busy) return;
    set("");
    if (term) {
      const c = v.toLowerCase();
      if (c === "clear") {
        add([]);
        return;
      }
      if (c === "theme") theme();
      const link = Object.hasOwn(commands, c)
        ? commands[c as keyof typeof commands]
        : null;
      add((h) => [
        {
          source: "$ " + v,
          answer: link
            ? "Open resource"
            : c === "theme"
              ? "Theme switched"
              : c === "orbit"
                ? "✦ You found the explorer’s flight log. Destination — Bhilai."
                : c === "help"
                  ? Object.keys(commands).join(" ") + " theme clear"
                  : "Unknown command. Type help.",
          links: link ? [{ title: c, url: link }] : [],
        },
        ...h,
      ]);
      return;
    }
    wait(true);
    try {
      const r = await fetch("/api/ask", {
        method: "POST",
        body: JSON.stringify({
          q: v,
          context: history[0]?.links
            .find((l) => l.url.startsWith("/projects/"))
            ?.url.split("/")[2],
        }),
      });
      if (r.ok && r.body && r.headers.has("X-Matches")) {
        const links = JSON.parse(
          decodeURIComponent(r.headers.get("X-Matches")!),
        );
        const reader = r.body.pipeThrough(new TextDecoderStream()).getReader();
        add((h) => [{ answer: "", source: v + " · Gemini", links }, ...h]);
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          add((h) => [{ ...h[0], answer: h[0].answer + value }, ...h.slice(1)]);
        }
        return;
      }
      const result = await r.json();
      if (!r.ok) throw Error(result.message);
      add((h) => [
        { ...result, source: v + " · " + result.source },
        ...h.slice(0, 19),
      ]);
    } catch {
      add((h) => [
        {
          source: v,
          answer: "Could not answer. Try again in a minute.",
          links: [],
        },
        ...h,
      ]);
    } finally {
      wait(false);
    }
  }
  return (
    <>
      {term && <p>Type help to list commands.</p>}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!search) submit(q);
        }}
      >
        <input
          autoFocus
          aria-label={panel}
          placeholder={
            search
              ? "Search pages, technologies and projects"
              : term
                ? "$ help"
                : "Ask about Mayank, a project or his experience…"
          }
          value={q}
          maxLength={400}
          onChange={(e) => set(e.target.value)}
        />
        {!search && (
          <button className="btn primary" disabled={busy}>
            {busy ? "Searching…" : term ? "Run" : "Ask"}
          </button>
        )}
      </form>
      {!term && !search && !history.length && (
        <p className="askNote">
          Answers use Mayank’s public portfolio. Some questions may go to
          Gemini. Keep private details out of chat.
        </p>
      )}
      <div
        className={term || search ? "results" : "results askResults"}
        aria-live="polite"
      >
        {search
          ? matches.length
            ? matches.map((e, i) => (
                <Link key={i} href={e.url}>
                  {e.title}
                </Link>
              ))
            : "No results"
          : history.map((r, i) => (
              <article key={i}>
                <strong>{r.source}</strong>
                <p style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>
                  {r.answer}
                </p>
                {r.links.map((e, j) => (
                  <Link key={j} href={e.url}>
                    {e.title} ↗
                  </Link>
                ))}
              </article>
            ))}
        {!search &&
          !term &&
          !history.length &&
          [
            "Who is Mayank?",
            "What are Mayank’s strongest projects?",
            "What are his ambassador roles?",
            "What’s his Instagram?",
            "Explain FieldProof AI",
            "Where can I download the resume?",
          ].map((v) => (
            <button disabled={busy} key={v} onClick={() => submit(v)}>
              {v}
            </button>
          ))}
      </div>
      {!!history.length && (
        <button disabled={busy} onClick={() => add([])}>
          Reset
        </button>
      )}
    </>
  );
}
