export const kinds = [
  "Profile",
  "Project",
  "Skill",
  "Education",
  "Experience",
  "Hackathon",
  "Achievement",
  "Certificate",
  "Research",
  "Gallery",
  "Blog",
  "Resume",
  "Availability",
  "Knowledge",
  "Settings",
] as const;
export type Entry = {
  id: string;
  kind: (typeof kinds)[number];
  title: string;
  summary: string;
  category: string;
  body: string;
  tags: string;
  repo: string;
  image: string;
  published: boolean;
  timelineCaption?: string;
};
export function entry(
  kind: Entry["kind"],
  id: string,
  title: string,
  summary: string,
  category = "",
  body = "",
  tags = "",
  repo = "",
): Entry {
  return {
    kind,
    id,
    title,
    summary,
    category,
    body,
    tags,
    repo,
    image: "",
    published: true,
  };
}
export const seed = [
  entry(
    "Profile",
    "about",
    "I’m Mayank Bhaskar Pathak.",
    "I study AI and machine learning in Bhilai, India. I build software for situations where the details matter, from a delivery that arrives two items short to a voice assistant that needs to show its sources.",
    "Tech Curious Guy",
    "I like starting with a question I can test. What happens when a warehouse loses connectivity? Can someone trace an AI answer back to a document? My projects are where I work through those questions.",
  ),
  entry(
    "Project",
    "fieldproof",
    "FieldProof AI",
    "Check a delivery, capture evidence and flag missing items without a network connection.",
    "Android",
    "A receiving team needs to reconcile a manifest before the truck leaves. A photo in a separate camera roll can easily lose its connection to the count.\n\nI built the inspection flow around local records. A scan identifies an item, the receiver confirms the quantity and Room keeps observations on the device. A deterministic report builder compares counts, then a supervisor can review discrepancies and export a PDF.\n\nThe key decision was to keep the arithmetic separate from AI suggestions. Device testing for scanning and sustained local inference remains open.",
    "Kotlin, Jetpack Compose, Room, Android, SQLite",
    "FieldProof-AI",
  ),
  entry(
    "Project",
    "campuspulse",
    "CampusPulse AI",
    "Explore academic trends and see how attendance, marks and assignments affect a risk indicator.",
    "Analytics",
    "A single warning label gives an educator little guidance on where to intervene. The dashboard breaks the score into factors and lets the user test changes.\n\nThe app validates academic records before calculating risk, forecasts and anomalies. A what-if simulator and intervention planner use those calculations. Gemini supports explanations while TypeScript computes the scores.\n\nThe weights are educational assumptions. Showing each contribution matters because the result cannot predict an individual outcome with certainty.",
    "Next.js, TypeScript, React, Gemini API, Recharts, Predictive analytics",
    "CampusPulse-AI",
  ),
  entry(
    "Project",
    "ragingoa",
    "RAGInGoa",
    "Ask a question by voice and follow the evidence behind the answer.",
    "Voice AI",
    "Spoken questions rarely use the exact words in source material. An answer also needs a way back to its evidence.\n\nThe Python service combines lexical and semantic retrieval. It assembles ranked passages for the language model and checks the generated answer against its context.\n\nA verification step still depends on retrieval quality. Inspecting the candidate passages makes it easier to separate a retrieval miss from a generation error.",
    "Python, FastAPI, RAG, FAISS, Next.js, TypeScript, LLMs",
    "RagGoaHackthone",
  ),
  entry(
    "Project",
    "jan-shield",
    "Jan Shield AI",
    "Trace a civic complaint from a resident’s report to an authority dashboard.",
    "Civic tech",
    "A short grievance can be hard to route when it contains several issues. The system combines the report category, text and duration to help organise review.\n\nA Python HTTP service validates submissions, records complaints in SQLite and uses role checks to separate citizen and authority actions. Audit records preserve changes.\n\nRule-based priorities need human review, particularly when wording is ambiguous. Keeping the original report available helps reviewers check the result.",
    "Python, JavaScript, SQLite, REST APIs",
    "jan-shield-ai-civic-intelligence-platform",
  ),
  entry(
    "Project",
    "health",
    "Health AI",
    "Explore a healthcare directory and a keyword-based symptom interface.",
    "Web",
    "Finding a relevant specialist can involve several disconnected searches. This prototype puts a directory, chat and report views in one interface.\n\nNext.js pages call JavaScript routes for doctors, hospitals and reports. A local rules engine matches terms against predefined categories.\n\nThe matching logic depends on phrasing. This is a software prototype with no clinical validation.",
    "React, Next.js, TypeScript, JavaScript, Node.js",
    "HEALTH-AI-Healthcare-Platform",
  ),
  entry(
    "Project",
    "ride",
    "Don’t Drink and Drive",
    "A full-stack ride booking project with a separate account service.",
    "Web",
    "A booking experience has to connect a rider’s account to a trip while keeping the interface responsive.\n\nThe React and Vite frontend connects to a Node.js service backed by MongoDB. The project includes JWT and bcrypt dependencies for authentication.\n\nService availability matters even when the interface looks ready. A separate database health check makes connection problems easier to identify. Live ride fulfilment is unverified.",
    "React, TypeScript, Vite, Node.js, MongoDB, Express.js",
    "donot_drink_and_drive",
  ),
  entry(
    "Education",
    "btech",
    "Rungta International Skills University",
    "B.Tech in Computer Science and Engineering, specialising in Artificial Intelligence and Machine Learning. Bhilai, India.",
    "2025–2029",
  ),
  entry(
    "Experience",
    "google",
    "Google Student Ambassador",
    "Technology community building on campus.",
    "2026",
  ),
  entry(
    "Experience",
    "pw",
    "PW Student Ambassador",
    "Student outreach and community engagement.",
    "Leadership",
  ),
  entry(
    "Hackathon",
    "builders",
    "iQOO Builders Cup India Edition",
    "FieldProof AI · Offline inventory inspection.",
    "2026",
  ),
  entry(
    "Hackathon",
    "wars",
    "PromptWars × Rungta University",
    "CampusPulse AI · Explainable academic analytics.",
    "Hackathon",
  ),
  entry(
    "Research",
    "retrieval",
    "Evidence in voice search",
    "How does a transcription error change the passages returned by keyword and vector search? I’m interested in comparing the two retrieval paths with the same spoken query.",
    "Research interest",
  ),
  entry(
    "Research",
    "arcane",
    "ARCANE",
    "Autonomous Adaptive Web Intelligence Network. A team research interest in autonomous web intelligence.",
    "Idea",
  ),
  entry(
    "Blog",
    "counts",
    "Why FieldProof counts before it explains",
    "A delivery of eight items against a manifest of ten is a useful test for an AI feature.",
    "Android",
    "The receiver needs two things. First, a record of what arrived. Second, a way to decide what to do about the gap. Mixing those tasks makes a simple count surprisingly difficult to audit.\n\nFieldProof stores observations with the inspection. The report builder takes the manifest, confirmed observations and discrepancies as inputs. The shortage follows from those records. A suggested recount can change without rewriting the observation.\n\nThat separation also gives me a test. Run the same inspection with the language model unavailable. The expected count, observed count and shortage should all stay the same.",
  ),
  entry(
    "Blog",
    "risk",
    "What changes a CampusPulse score?",
    "Following a ten-point change through a weighted calculation.",
    "Analytics",
    "CampusPulse uses three gaps. Each gap is the distance from 100 for a particular input. Attendance and current marks each carry a weight of 0.4. Assignment completion carries 0.2.\n\nHold two inputs fixed and increase attendance by ten points. Its gap falls by ten, so the overall indicator falls by four. The same change in assignment completion moves the score by two.\n\nThis is why the interface needs to show the weights. They describe a design choice about how to combine inputs. They cannot tell us what will happen to a student.",
  ),
];
export const projects = (data: Entry[]) =>
  data.filter((e) => e.kind === "Project");
export const timeline = (data: Entry[]) =>
  data.filter((e) => ["Education", "Experience", "Hackathon"].includes(e.kind));
export function sections(data: Entry[]) {
  return [
    ["Education", data.filter((e) => e.kind === "Education")],
    ["Selected projects", projects(data).slice(0, 4)],
    [
      "Leadership and hackathons",
      data.filter((e) => ["Experience", "Hackathon"].includes(e.kind)),
    ],
    ["Additional experience", data.filter((e) => e.kind === "Resume")],
  ] as [string, Entry[]][];
}
export const tech = (data: Entry[]) =>
  Array.from(
    new Set(
      data
        .filter((e) => ["Project", "Skill"].includes(e.kind))
        .flatMap((e) =>
          e.kind === "Skill"
            ? [e.title]
            : e.tags.split(",").map((t) => t.trim()),
        )
        .filter(Boolean),
    ),
  );
export const destination = (e: Entry) =>
  e.kind === "Project"
    ? "/projects/" + e.id
    : e.kind === "Blog"
      ? "/blog/" + e.id
      : (
          {
            Profile: "/about",
            Research: "/research",
            Certificate: "/achievements",
            Achievement: "/achievements",
            Gallery: "/gallery",
            Resume: "/resume",
            Skill: "/skills",
            Availability: "/contact",
            Knowledge: "/about",
            Settings: "/",
          } as Record<string, string>
        )[e.kind] || "/experience";
