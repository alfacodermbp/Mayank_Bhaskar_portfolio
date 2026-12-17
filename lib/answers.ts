import { type Entry, projects } from "./content";
import { social } from "./info";

const link = (title: string, url: string) => ({ title, url });
export function profileAnswer(
  rows: Entry[],
  question: string,
  context?: string,
) {
  const data = rows.filter((e) => e.published);
  const q = question
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "");
  const work = projects(data);
  const byKind = (kind: Entry["kind"]) => data.filter((e) => e.kind === kind);
  const education = byKind("Education")[0],
    roles = byKind("Experience"),
    profile = byKind("Profile")[0];
  const description = (e: Entry) =>
    [e.title, e.category && "(" + e.category + ")", e.summary]
      .filter(Boolean)
      .join(" ");
  const reply = (answer: string, ...links: ReturnType<typeof link>[]) => ({
    answer,
    links,
    source: "Local portfolio search",
  });
  const socialLinks = [
    link("Instagram · @pathakmayank20", social.instagram),
    link("LinkedIn", social.linkedin),
    link("GitHub", social.github),
  ];
  if (/\b(insta|instagram|ig|pathakmayank20)\b/.test(q))
    return reply("Mayank’s Instagram is @pathakmayank20.", socialLinks[0]);
  if (
    /\b(where (is|does).*(from|live)|kahan|location|city)\b/.test(q) &&
    education
  )
    return reply(description(education), link("Education", "/experience"));
  if (/\b(resume|cv|curriculum vitae)\b/.test(q))
    return reply(
      "Read Mayank’s résumé online or download the PDF.",
      link("Download PDF", "/resume.pdf"),
      link("View résumé", "/resume"),
    );
  const flat = (v: string) => v.toLowerCase().replace(/[^a-z0-9]/g, "");
  const project =
    work.find((e) =>
      [e.id, e.title].some(
        (s) => flat(s).length > 3 && flat(q).includes(flat(s)),
      ),
    ) ??
    (/\b(it|its|this project|that project|its stack|tech stack|repo)\b/.test(q)
      ? work.find((e) => e.id === context)
      : undefined);
  if (project) {
    if (
      context === project.id &&
      /\b(stack|technologies|built with|tools)\b/.test(q) &&
      project.tags
    )
      return reply(
        project.title + " uses " + project.tags + ".",
        link("Case study", "/projects/" + project.id),
      );
    const detail = project.body.split("\n\n")[0];
    return reply(
      project.title +
        " — " +
        project.summary +
        (/\b(how|explain|details)\b/.test(q) && detail ? "\n\n" + detail : "") +
        (project.tags ? "\n\nBuilt with " + project.tags + "." : ""),
      link("Case study", "/projects/" + project.id),
      ...(project.repo
        ? [link("Source on GitHub", social.github + "/" + project.repo)]
        : []),
    );
  }
  if (/\b(email|contact|reach|hire|connect|socials?|linkedin|e-mail)\b/.test(q))
    return reply(
      "Reach Mayank at " +
        social.email +
        " or send a message through the contact page.",
      link("Contact Mayank", "/contact"),
      ...socialLinks,
    );
  if (
    /\b(ambassador|leadership|google|pw|experience|roles)\b/.test(q) &&
    roles.length
  )
    return reply(
      roles.map(description).join("\n\n"),
      link("Mayank’s journey", "/experience"),
    );
  if (/\b(hackathons?|competitions?)\b/.test(q) && byKind("Hackathon").length)
    return reply(
      byKind("Hackathon").map(description).join("\n\n"),
      link("Journey", "/experience"),
    );
  if (
    /\b(college|university|study|studies|studying|course|degree|graduation|graduate|education|batch|location|based|city|school|btech|branch)\b/.test(
      q,
    ) &&
    education
  )
    return reply(description(education), link("Education", "/experience"));
  if (/\b(skills?|technologies|stack|languages)\b/.test(q) && work.length)
    return reply(
      "Technologies used across Mayank’s published projects include " +
        Array.from(
          new Set(work.flatMap((e) => e.tags.split(/,\s*/)).filter(Boolean)),
        ).join(", ") +
        ".",
      link("Explore by skill", "/skills"),
    );
  if (
    /\b(projects|portfolio|work|built)\b/.test(q) &&
    work.length &&
    !work.some((e) =>
      e.tags.split(", ").some((t) => t && q.includes(t.toLowerCase())),
    )
  )
    return reply(
      work
        .slice(0, 3)
        .map((e) => e.title + " — " + e.summary)
        .join("\n\n"),
      link("All projects", "/projects"),
      ...work.slice(0, 3).map((e) => link(e.title, "/projects/" + e.id)),
    );
  if (/github/.test(q))
    return reply(
      "Mayank publishes code on GitHub as alfacodermbp.",
      socialLinks[2],
    );
  if (
    /^(hi|hello|hey|mayank)[!.? ]*$|who (is|are)|introduce|tell me about (mayank|him|yourself)|about you|mayank kaun/.test(
      q,
    ) &&
    profile
  )
    return reply(
      [
        profile.title,
        education ? description(education) : profile.summary,
        roles
          .map(
            (e) => e.title + (e.id === "google" ? " (" + e.category + ")" : ""),
          )
          .join(" · "),
      ]
        .filter(Boolean)
        .join("\n\n"),
      link("About Mayank", "/about"),
      link("Projects", "/projects"),
    );
}
