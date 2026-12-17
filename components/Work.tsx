"use client";
import { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  Boxes,
  Code2,
} from "lucide-react";
import { Entry, tech, projects } from "@/lib/content";
const screens = [
  "01_dashboard",
  "03_live_scanner",
  "04_product_verification",
  "06_discrepancy_detection",
  "07_final_report",
];
const flows: Record<string, string[][]> = {
  ragingoa: [
    ["Voice", "Sarvam converts speech to a text query."],
    ["Search", "BM25 matches words while FAISS finds nearby embeddings."],
    ["Rank", "The hybrid retriever merges and ranks candidate passages."],
    ["Answer", "A language model receives the selected context."],
    ["Verify", "A guardrail checks the answer against retrieved evidence."],
  ],
  fieldproof: [
    ["Scan", "Identify an item against a local manifest."],
    [
      "Record",
      "Room stores confirmed observations and references to evidence.",
    ],
    ["Review", "A deterministic comparison flags differences for review."],
    ["Export", "The PDF exporter creates a shareable report."],
  ],
  campuspulse: [
    ["Import", "Validate academic data and check for anomalies."],
    ["Calculate", "Score gaps and calculate forecasts with TypeScript."],
    ["Explore", "Change one input and compare scenarios."],
    ["Explain", "Gemini can help interpret calculated results."],
  ],
  "jan-shield": [
    ["Report", "Capture a complaint and its location."],
    ["Analyse", "Score the category and description in Python."],
    ["Review", "Authority roles control updates to SQLite records."],
  ],
  health: [
    ["Interface", "Search a directory or enter a question."],
    ["API", "JavaScript routes handle requests."],
    ["Match", "Rules map keywords to predefined categories."],
  ],
  ride: [
    ["Client", "React and Vite render the booking interface."],
    ["Service", "A Node.js server handles requests."],
    ["Database", "MongoDB stores application records."],
  ],
};
function Simulator() {
  const [values, set] = useState([80, 65, 70]);
  const score = 100 - (values[0] * 0.4 + values[1] * 0.4 + values[2] * 0.2);
  return (
    <div className="sim">
      <div className="eyebrow">CampusPulse · What-if simulator</div>
      <h3>
        {score.toFixed(1)} ·{" "}
        {score >= 50 ? "High" : score >= 30 ? "Moderate" : "Low"} risk
      </h3>
      {["Attendance", "Current marks", "Assignments"].map((k, i) => (
        <label key={k}>
          {k} · {values[i]}%
          <input
            type="range"
            value={values[i]}
            onChange={(e) =>
              set(values.map((v, j) => (i === j ? Number(e.target.value) : v)))
            }
          />
        </label>
      ))}
      <p>Illustrative inputs. This heuristic is not a probability.</p>
    </div>
  );
}
export function Visual({
  item,
  diagram = false,
}: {
  item: Entry;
  diagram?: boolean;
}) {
  const [n, set] = useState(0),
    steps = flows[item.id] || [];
  if (!diagram && item.image)
    return <img className="media" src={item.image} alt={item.title} />;
  if (!diagram && item.id === "fieldproof")
    return (
      <div className="stage phone">
        <button title="Previous screen" onClick={() => set((n + 4) % 5)}>
          <ArrowLeft />
        </button>
        <img
          width={540}
          height={1200}
          loading="lazy"
          src={"/" + screens[n] + ".webp"}
          alt={"FieldProof " + screens[n].slice(3).replaceAll("_", " ")}
        />
        <button title="Next screen" onClick={() => set((n + 1) % 5)}>
          <ArrowRight />
        </button>
      </div>
    );
  if (!diagram && item.id === "campuspulse")
    return (
      <div className="stage">
        <Simulator />
      </div>
    );
  if (!diagram && item.id === "jan-shield")
    return (
      <figure>
        <img
          className="media"
          src="/screen.webp"
          alt="Jan Shield authority dashboard design"
        />
        <figcaption>Dashboard concept from the project repository</figcaption>
      </figure>
    );
  if (!steps.length) return null;
  return (
    <div className="stage">
      <div className="flow">
        <Boxes size={34} />
        <h3>How it works</h3>
        <div className="actions">
          {steps.map(([k], i) => (
            <button key={k} aria-pressed={n === i} onClick={() => set(i)}>
              {i + 1} / {k}
            </button>
          ))}
        </div>
        <p aria-live="polite">{steps[n][1]}</p>
      </div>
    </div>
  );
}
export function Work({
  items,
  featured = false,
}: {
  items: Entry[];
  featured?: boolean;
}) {
  const [filter, set] = useState("All"),
    [n, select] = useState(0);
  const list = featured
    ? items.slice(0, 3)
    : items.filter((e) => filter === "All" || e.category === filter);
  const item = list[n];
  if (!item) return null;
  return (
    <>
      <div className="actions filters">
        {(featured
          ? list.map((e) => e.title)
          : ["All", ...new Set(items.map((e) => e.category))]
        ).map((k, i) => (
          <button
            key={k}
            aria-pressed={featured ? i === n : filter === k}
            onClick={() => {
              if (featured) select(i);
              else {
                set(k);
                select(0);
              }
            }}
          >
            {k}
          </button>
        ))}
      </div>
      {(featured ? [item] : list).map((e) => (
        <article key={e.id} className="split work">
          <div>
            <div className="eyebrow">{e.category}</div>
            <h3>{e.title}</h3>
            <p>{e.summary}</p>
            <p>{e.tags}</p>
            <Link className="btn primary" href={"/projects/" + e.id}>
              View case study <ArrowUpRight />
            </Link>
          </div>
          <Visual item={e} />
        </article>
      ))}
    </>
  );
}
export function Skills({ items }: { items: Entry[] }) {
  const tags = tech(items),
    [tag, set] = useState(tags[0]);
  return (
    <div className="split">
      <div className="actions filters">
        {tags.map((t) => (
          <button aria-pressed={t === tag} key={t} onClick={() => set(t)}>
            {t}
          </button>
        ))}
      </div>
      <div className="evidence">
        <Code2 />
        <h3>{tag}</h3>
        {items
          .filter((e) => e.kind === "Skill" && e.title === tag)
          .map((e) => (
            <p key={e.id}>{e.summary}</p>
          ))}
        {projects(items)
          .filter((e) => e.tags.split(", ").includes(tag))
          .map((e) => (
            <Link key={e.id} href={"/projects/" + e.id}>
              {e.title} ↗
            </Link>
          ))}
      </div>
    </div>
  );
}
