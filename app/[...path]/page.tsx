import GuideSlot from "@/components/GuideSlot";
import { notFound } from "next/navigation";
import Link from "next/link";
import { published } from "@/lib/store";
import { Entry, projects, timeline, sections, tech } from "@/lib/content";
import { social } from "@/lib/info";
import { Listing, Footer, Journey } from "@/components/Shared";
import { Visual, Skills, Work } from "@/components/Work";
import { Contact, Gallery, Print } from "@/components/Forms";
export const dynamic = "force-dynamic";
const titles: Record<string, string> = {
  about: "About me",
  projects: "My work",
  experience: "My journey",
  skills: "Technical expertise",
  blog: "Engineering notes",
  research: "Research & exploration",
  achievements: "Achievements & certifications",
  gallery: "Gallery",
  contact: "Let’s build something interesting.",
  resume: "Mayank Bhaskar Pathak",
  privacy: "Privacy",
};
type Props = { params: Promise<{ path: string[] }> };
async function get({ params }: Props) {
  const { path } = await params,
    [page, id] = path;
  const data = await published();
  const item = data.find(
    (e) =>
      e.id === id &&
      ((e.kind === "Project" && page === "projects") ||
        (e.kind === "Blog" && page === "blog")),
  );
  if (!Object.hasOwn(titles, page) || path.length > 2 || (id && !item))
    notFound();
  return {
    page,
    item,
    data,
    title: item?.title || titles[page],
    url: "/" + path.join("/"),
  };
}
export async function generateMetadata(props: Props) {
  const { title, url, item, page } = await get(props);
  return {
    title: page === "resume" ? "Resume" : title,
    description:
      item?.summary ||
      title +
        " · Mayank Bhaskar Pathak, AI & ML engineering student and software developer in Bhilai, India.",
    alternates: { canonical: url },
  };
}
function Study({ item, data }: { item: Entry; data: Entry[] }) {
  const list = projects(data),
    next = list[(list.findIndex((e) => e.id === item.id) + 1) % list.length],
    project = item.kind === "Project";
  return (
    <>
      <p className="lead">{item.summary}</p>
      {project && (
        <>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "SoftwareSourceCode",
                name: item.title,
                description: item.summary,
                codeRepository: social.github + "/" + item.repo,
              }).replaceAll("<", "\\u003c"),
            }}
          />
          <p>{item.tags}</p>
          {item.id === "fieldproof" && (
            <p>iQOO Builders Cup India Edition 2026</p>
          )}
          {item.id === "campuspulse" && <p>PromptWars × Rungta University</p>}
          <Visual item={item} />
        </>
      )}
      <article className="reading">
        {item.body.split("\n\n").map((p, i) => (
          <div key={i}>
            {project && (
              <h2>
                {
                  ["The problem", "Engineering decisions", "Lessons & limits"][
                    i
                  ]
                }
              </h2>
            )}
            <p>{p}</p>
          </div>
        ))}
      </article>
      {project &&
        ["fieldproof", "campuspulse", "jan-shield"].includes(item.id) && (
          <Visual item={item} diagram />
        )}
      <div className="actions">
        {item.repo && (
          <a href={social.github + "/" + item.repo} className="btn">
            View repository ↗
          </a>
        )}
        <Link
          className="btn primary"
          href={project ? "/projects/" + next.id : "/blog"}
        >
          {project ? "Next · " + next.title : "All notes"} →
        </Link>
      </div>
    </>
  );
}
export default async function Page(props: Props) {
  const { data, page, item, title, url } = await get(props);
  const kind = (k: Entry["kind"]) => data.filter((e) => e.kind === k);
  const profile = kind("Profile")[0];
  const gallery = kind(page === "gallery" ? "Gallery" : "Certificate").filter(
    (e) => e.image,
  );
  return (
    <>
      <div className={"wrap page " + page}>
        <div className="eyebrow">
          {item?.category ||
            (page === "resume" ? "Resume" : "Mayank Bhaskar Pathak")}
        </div>
        <h1>{title}</h1>
        {item ? (
          <Study item={item} data={data} />
        ) : (
          <>
            {page === "about" && (
              <>
                <div className="split">
                  <div>
                    <p className="lead">{profile?.summary}</p>
                    <p>{profile?.body}</p>
                    <div className="actions">
                      <Link className="btn primary" href="/projects">
                        See my projects ↗
                      </Link>
                      <Link className="btn" href="/resume">
                        Resume
                      </Link>
                    </div>
                  </div>
                  <img
                    className={
                      profile?.image ? "portrait" : "portrait traveler"
                    }
                    src={profile?.image || "/adventurer.webp"}
                    alt={
                      profile?.image
                        ? "Mayank Bhaskar Pathak"
                        : "Illustrated adventurer"
                    }
                  />
                </div>
                <Journey items={timeline(data)} />
              </>
            )}
            {page === "projects" && <Work items={projects(data)} />}
            {page === "skills" && (
              <>
                <p>Select a technology to see where I’ve used it.</p>
                <Skills items={data} />
              </>
            )}
            {page === "experience" && (
              <>
                <Journey items={timeline(data)} />
                <Link className="btn" href="/achievements">
                  Achievements ↗
                </Link>
              </>
            )}
            {page === "research" && (
              <>
                <Listing items={kind("Research")} />
                <Link href="/blog">Read my notes ↗</Link>
              </>
            )}
            {page === "blog" && <Listing items={kind("Blog")} />}
            {page === "achievements" && (
              <>
                <Listing
                  items={[...kind("Achievement"), ...kind("Experience")]}
                />
                <Gallery items={gallery} />
              </>
            )}
            {page === "gallery" &&
              (gallery.length ? (
                <Gallery items={gallery} />
              ) : (
                <>
                  <p>
                    While I put together my event photos, explore the projects I
                    built at hackathons.
                  </p>
                  <Work items={projects(data).slice(0, 2)} featured />
                </>
              ))}
            {page === "contact" && (
              <>
                <Listing items={kind("Availability")} />
                <Contact />
              </>
            )}
            {page === "resume" && (
              <>
                <p>AI & ML Engineering Student · Software Developer · India</p>
                <p>
                  <a href={"mailto:" + social.email}>{social.email}</a> ·{" "}
                  <a href={social.github}>GitHub</a> ·{" "}
                  <a href={social.linkedin}>LinkedIn</a>
                </p>
                <div className="actions">
                  <a className="btn primary" download href="/resume.pdf">
                    Download PDF ↓
                  </a>
                  <Print />
                </div>
                <h2>Technical skills</h2>
                <p>{tech(data).join(", ")}</p>
                {sections(data).map(([k, list]) =>
                  list.length ? (
                    <section key={k}>
                      <h2>{k}</h2>
                      {list.map((e) => (
                        <p key={e.id}>
                          <strong>
                            {e.kind === "Project" ? (
                              <Link href={"/projects/" + e.id}>{e.title}</Link>
                            ) : (
                              e.title
                            )}{" "}
                            · {e.category}
                          </strong>
                          <br />
                          {e.summary}
                        </p>
                      ))}
                    </section>
                  ) : null,
                )}
              </>
            )}
            {page === "privacy" && (
              <div className="reading">
                <p>
                  This site counts page views without advertising cookies. Your
                  browser stores theme, motion, guide, quality and sound
                  preferences. A short-lived administrator cookie is used when
                  signing in.
                </p>
                <p>
                  Contact details and messages are stored to respond to
                  enquiries and may be forwarded through Resend. The assistant
                  searches public content and, when enabled, sends the question
                  and matching excerpts to Google Gemini. Please keep private
                  information out of questions.
                </p>
                <p>
                  For data access or deletion, email{" "}
                  <a href={"mailto:" + social.email}>{social.email}</a>.
                </p>
              </div>
            )}
          </>
        )}
      </div>
      <Footer />
      {page !== "privacy" && <GuideSlot route={url} />}
    </>
  );
}
