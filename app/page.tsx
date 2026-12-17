import Hero from "@/components/Hero";
import { published } from "@/lib/store";
import { projects, timeline } from "@/lib/content";
import { Work, Skills } from "@/components/Work";
import { Contact, Stats } from "@/components/Forms";
import { Journey, Footer, Section, Listing } from "@/components/Shared";
import { social } from "@/lib/info";
import Link from "next/link";
export const dynamic = "force-dynamic";
export const metadata = { alternates: { canonical: "/" } };
export default async function Page() {
  const data = await published(),
    profile = data.find((e) => e.kind === "Profile");
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Person",
            name: "Mayank Bhaskar Pathak",
            sameAs: [social.github, social.linkedin],
          }),
        }}
      />
      <Hero />
      <div className="petalField" aria-hidden="true">
        {Array.from({ length: 44 }, (_, i) => (
          <i
            key={i}
            style={{
              left: ((i * 47) % 101) + "%",
              top: ((i * 31) % 107) + "%",
              animationDelay: -(i * 2.7) + "s",
              animationDuration: 9 + (i % 12) + "s",
            }}
          />
        ))}
      </div>{" "}
      <div className="wrap posterBody">
        {profile && (
          <Section id="about" title={profile.title} url="/about">
            <p className="lead">{profile.summary}</p>
          </Section>
        )}
        <Section id="projects" title="Selected work" url="/projects">
          <Work items={projects(data)} featured />
        </Section>
        <Section id="skills" title="Technical expertise" url="/skills">
          <Skills items={data} />
        </Section>
        <Section id="experience" title="My journey" url="/experience">
          <Journey items={timeline(data)} />
        </Section>
        <Section id="research" title="Research & exploration" url="/research">
          <Listing items={data.filter((e) => e.kind === "Research")} />
          <Link href="/blog">Read my engineering notes ↗</Link>
        </Section>
        <Section id="github" title="Digital footprint">
          <Stats />
        </Section>
        <Section
          id="contact"
          title="Let’s build something interesting."
          url="/contact"
        >
          <Listing items={data.filter((e) => e.kind === "Availability")} />
          <Contact />
        </Section>
      </div>
      <Footer />
    </>
  );
}
