// All costumes share the same joint names. Only the selected rig mounts.
const cast = {
  about: [
    "Ren",
    "mentor",
    "272442",
    "8171c4",
    "dd333d",
    "h1,summary,.actions a",
    1.04,
  ],
  projects: [
    "Kite",
    "scout",
    "172b42",
    "43779a",
    "e85624",
    ".work h2,.work h3,.stage,.work a,a[href*=github],.reading h2",
    1.2,
  ],
  skills: [
    "Nami",
    "inventor",
    "27344e",
    "507698",
    "078987",
    ".filters button[aria-pressed=true],.evidence,.filters button",
    1.16,
  ],
  experience: [
    "Rin",
    "courier",
    "632438",
    "c64238",
    "20446b",
    "summary,.row h3,.btn",
    1.1,
  ],
  achievements: [
    "Flint",
    "champion",
    "843023",
    "ed752b",
    "b31938",
    "article h2,article h3,summary,.gallery button",
    1.32,
  ],
  research: [
    "Iris",
    "analyst",
    "28203c",
    "635779",
    "583ca0",
    "h2,h3,summary,.reading,a[href='/blog']",
    0.84,
  ],
  gallery: [
    "Sol",
    "explorer",
    "245257",
    "339982",
    "dc5224",
    ".gallery button,.work h2,.stage,.work a",
    1.27,
  ],
  resume: [
    "Rei",
    "captain",
    "26263c",
    "645268",
    "305380",
    "a[download],h2,.btn",
    0.91,
  ],
  contact: [
    "Pip",
    "host",
    "7c263d",
    "e35061",
    "b91452",
    ".email,a[href*=instagram],a[href*=linkedin],a[href*=github],form button",
    1.12,
  ],
  blog: [
    "Jun",
    "reader",
    "53302b",
    "ad5236",
    "1d736f",
    "h2,h3,article a,.reading",
    0.86,
  ],
  missing: [
    "Moss",
    "wanderer",
    "273049",
    "617aaa",
    "bc4932",
    "a[href='/']",
    1.03,
  ],
} as const;
export function character(route: string) {
  const [, key, slug] = route.split("/");
  const id = Object.hasOwn(cast, key) ? (key as keyof typeof cast) : "missing";
  const [name, role, ink, hair, accent, targets, speed] = cast[id];
  const variant = slug
    ? Array.from(slug).reduce((n, c) => n + c.charCodeAt(0), 0)
    : 0;
  const index = (Object.keys(cast).indexOf(id) + variant) % 11;
  return {
    id,
    name: slug ? name + " · " + slug : name,
    role,
    ink: "#" + ink,
    hair: "#" + hair,
    accent: [1, 3, 5, 7, 9].includes(index) ? "#ac1936" : "#" + accent,
    targets,
    speed,
    index,
    scale: role === "captain" ? 1.04 : 1,
    tilt: role === "wanderer" ? 9 : role === "analyst" ? -4 : 2,
    gesture: ["host", "explorer", "champion"].includes(role)
      ? "WAVING"
      : "PRESENTING",
    skin: ["#ffdab9", "#d99574", "#ffccaa", "#f5b58d"][index % 4],
  };
}
export type Character = ReturnType<typeof character>;
