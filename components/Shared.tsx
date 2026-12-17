import Link from "next/link";
import { Entry } from "@/lib/content";
import { links } from "@/lib/info";
import { ArrowUpRight } from "lucide-react";
export function Section({
  id,
  title,
  url,
  children,
}: {
  id: string;
  title: string;
  url?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="chapter" id={id}>
      <div className="spread">
        <h2>{title}</h2>
        {url && (
          <Link className="round" aria-label={"More about " + title} href={url}>
            <ArrowUpRight />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}
export function Journey({ items }: { items: Entry[] }) {
  return items.map((e, i) => (
    <details key={e.id} open={i === 0}>
      <summary>
        <span className="eyebrow">{e.category}</span>
        {e.title}
      </summary>
      <p>{e.summary}</p>
      {e.body && <p>{e.body}</p>}
    </details>
  ));
}
export function Listing({ items }: { items: Entry[] }) {
  return items.map((e) => (
    <article className="row" key={e.id}>
      <div className="eyebrow">{e.category}</div>
      <div>
        <h3>
          {e.kind === "Blog" ? (
            <Link href={"/blog/" + e.id}>{e.title} ↗</Link>
          ) : (
            e.title
          )}
        </h3>
        <p>{e.summary}</p>
        {e.kind !== "Blog" && e.body && <p>{e.body}</p>}
      </div>
    </article>
  ));
}
export function Footer() {
  return (
    <footer>
      <strong>Mayank Bhaskar Pathak</strong>
      <div className="actions">
        {Object.entries(links).map(([k, v]) => (
          <Link key={k} href={v}>
            {k}
          </Link>
        ))}
      </div>
    </footer>
  );
}
