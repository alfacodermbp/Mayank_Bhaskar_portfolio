import { Entry, destination, projects } from "./content";
import { links, social } from "./info";
export function documents(data: Entry[]) {
  return [
    ...Object.entries(links).map(([title, url]) => ({
      title,
      url,
      text:
        (
          {
            Contact:
              "Email " +
              social.email +
              " or reach Mayank on LinkedIn or Instagram @pathakmayank20.",
            Resume: "Download the PDF or print a copy from the resume page.",
            Work:
              "Selected projects include " +
              projects(data)
                .slice(0, 3)
                .map((e) => e.title)
                .join(", ") +
              ".",
            Skills:
              "Explore technologies and related projects. Select React or Next.js for frontend examples.",
          } as Record<string, string>
        )[title] || title,
    })),
    ...data
      .filter((e) => e.published && e.kind !== "Settings")
      .map((e) => ({
        title: e.title,
        url: destination(e),
        text: [e.summary, e.tags, e.body].filter(Boolean).join(" "),
      })),
  ];
}
export function search(data: Entry[], q: string) {
  const words = q
    .toLowerCase()
    .split(/[^a-z0-9.]+/)
    .filter(
      (w) =>
        w.length > 2 &&
        ![
          "mayank",
          "what",
          "are",
          "his",
          "how",
          "can",
          "has",
          "the",
          "with",
          "does",
          "explain",
          "worked",
          "which",
          "from",
          "about",
          "tell",
          "where",
          "you",
        ].includes(w),
    );
  if (words.includes("frontend")) words.push("react", "next.js");
  if (words.includes("projects")) words.push("work");
  if (!words.length)
    words.push(q.toLowerCase().includes("ai") ? "ai" : "about");
  return documents(data)
    .map((d) => ({
      ...d,
      score: words.reduce(
        (s, w) =>
          s +
          (d.title.toLowerCase().includes(w)
            ? 6
            : d.text.toLowerCase().includes(w)
              ? 1
              : 0),
        0,
      ),
    }))
    .filter((d) => d.score)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);
}
