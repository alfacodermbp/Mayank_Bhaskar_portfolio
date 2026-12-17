export const order = [
  "fieldproof",
  "campuspulse",
  "ragingoa",
  "health",
  "jan-shield",
  "ride",
];
export const stops = [0.155, 0.307, 0.49, 0.61, 0.73, 0.85];
export const clamp = (v: number) => Math.max(0, Math.min(1, v));
export function smooth(a: number, b: number, p: number) {
  const t = clamp((p - a) / (b - a));
  return t * t * (3 - 2 * t);
}
export function frameAt(p: number, points: number[]) {
  const times = [0, ...points, 0.944, 1];
  const distances = [
    0,
    ...points.map((_, i) => 23 + 24 * i + (i > 1 ? 7 : 0)),
    23 + 24 * (points.length - 1) + (points.length > 2 ? 7 : 0) + 19,
    23 + 24 * (points.length - 1) + (points.length > 2 ? 7 : 0) + 22,
  ];
  let i = 0;
  while (i < times.length - 2 && p > times[i + 1]) i++;
  const t = clamp((p - times[i]) / (times[i + 1] - times[i]));
  // Move quickly between rooms, then ease into a slower approach at each sign.
  const pace =
    i === 0
      ? 1 - Math.pow(1 - t, 2.1)
      : t - (Math.sin(2 * Math.PI * t) * 0.87) / (2 * Math.PI);
  return distances[i] + pace * (distances[i + 1] - distances[i]);
}
export function pointList(count: number) {
  return count === 6
    ? stops
    : Array.from(
        { length: count },
        (_, i) => 0.16 + (i * 0.68) / Math.max(1, count - 1),
      );
}
export const titles: Record<string, [string, string]> = {
  fieldproof: ["Offline-first Android intelligence", "See. Verify. Act."],
  campuspulse: [
    "Predictive academic intelligence",
    "Predict. Prevent. Perform.",
  ],
  ragingoa: ["Voice intelligence and RAG", "Speak. Retrieve. Verify."],
  health: [
    "Healthcare technology",
    "Healthcare directory and keyword-based search.",
  ],
  "jan-shield": [
    "Civic intelligence",
    "Follow a complaint from report to review.",
  ],
  ride: ["Full stack development", "Ride booking and account management."],
};
export const number = (i: number) => String(i).padStart(2, "0");
