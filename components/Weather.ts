import type { Quality } from "@/lib/quality";
import { smooth } from "@/lib/flight";
const shapes = new Map<string, Path2D>();
const tau = Math.PI * 2;
const gold = "#f6bb57",
  ink = "#260f16",
  scarlet = "#bd1b30";
// Coordinates in the dragon's local frame, facing right.
function paint(
  c: CanvasRenderingContext2D,
  path: string,
  color: string,
  edge = ink,
  width = 1.3,
) {
  let shape = shapes.get(path);
  if (!shape) {
    shape = new Path2D(path);
    shapes.set(path, shape);
  }
  c.fillStyle = color;
  c.fill(shape);
  if (width) {
    c.strokeStyle = edge;
    c.lineWidth = width;
    c.stroke(shape);
  }
}
function dragon(c: CanvasRenderingContext2D, t: number) {
  c.lineJoin = "round";
  c.lineCap = "round";
  const wave = (j: number) =>
    Math.sin(j * 0.178 - t) * (5 + 14 * smooth(0, 35, j)) - 5 * Math.sin(-t);
  // The spine controls the tail, mane, overlapping scales and paired claws.
  for (let j = 45; j >= 0; j--) {
    const y = wave(j),
      r = (1 - Math.pow(j / 48, 2)) * 9 + 1;
    c.save();
    c.translate(-j * 4.1, y);
    c.rotate(Math.atan((y - wave(j + 1)) / 4.1));
    c.scale(r / 10, r / 10);
    if (j === 45)
      paint(
        c,
        "M0 0Q-19 -29 -39 -14L-28 -10L-49 0L-19 6L-28 16Q-6 12 0 0",
        scarlet,
      );
    if (j % 2 === 0)
      paint(
        c,
        "M3 -6Q-4 -21 -16 -21L-10 -14L-18 -15L-5 -4",
        j % 4 === 0 ? gold : scarlet,
      );
    if (j === 9 || j === 29) {
      c.save();
      c.rotate(0.25 * Math.sin(t + j));
      paint(
        c,
        "M4 4 Q12 12 2 21 L-9 27 L-3 35 L-11 31 L-11 38 L-16 31 L-22 34 L-18 25 L-5 16 L-7 6",
        ink,
      );
      paint(
        c,
        "M-22 34L-16 31L-19 38 M-11 38L-11 31L-7 36 M-3 35L-9 27L1 32",
        gold,
        ink,
        0.6,
      );
      c.restore();
    }
    paint(
      c,
      "M4 -9Q-3 -13 -8 -6L-11 1L-8 8L3 11Q10 1 4 -9",
      j % 2 ? "#46202a" : "#38151f",
      ink,
      1,
    );
    paint(c, "M-7 5Q-1 8 6 3L4 10Q-1 13 -7 9", gold, ink, 0.65);
    paint(c, "M-6 -5L-2 -8L2 -5L-2 -6", "#e4542b", ink, 0);
    c.restore();
  }
  c.save();
  c.rotate(Math.sin(t) * 0.08);
  paint(
    c,
    "M-9 -7Q-27 -32 -57 -28L-42 -23L-61 -20Q-34 -18 -31 -3L-48 -3L-22 8L-39 15Q-18 18 -2 11L6 22L11 7",
    scarlet,
  );
  paint(
    c,
    "M3 -9L-13 -26L-19 -40L-19 -27L-38 -36L-32 -29L-49 -32L-31 -24L-17 -21L-7 -7 M10 -10L0 -32L-2 -20L-11 -25L1 -8",
    gold,
  );
  paint(
    c,
    "M-11 -9L-29 -16L-16 0L-23 6L-11 8Q-2 16 11 12L27 15L34 11L19 8L36 6L35 -2Q31 -6 25 -2L17 -3L11 -13L-4 -15Z",
    "#6b1b21",
  );
  paint(c, "M-19 -9Q1 -12 8 -4L17 -7L13 1L3 4L-9 1L-18 5L-11 -2", ink);
  paint(
    c,
    "M-7 -4L11 -1Q4 5 -7 -4 M28 7L26 12L23 7M17 7L15 12L11 6",
    "#fff4c1",
    ink,
    0.6,
  );
  paint(
    c,
    "M-23 -18L-3 -16L13 -5L-6 -9L-15 -7L-11 -12Z M-6 10Q4 22 17 17Q8 19 7 29L2 21L-9 23L-2 16",
    gold,
  );
  c.fillStyle = ink;
  c.beginPath();
  c.arc(31, 0, 2, 0, tau);
  c.fill();
  for (const side of [-1, 1]) {
    c.beginPath();
    c.moveTo(30, 4);
    c.bezierCurveTo(69, side * 22, 17, side * 36, -8, side * 26);
    c.quadraticCurveTo(-36, side * 18, -56, side * 30 + 9 * Math.sin(t));
    c.strokeStyle = ink;
    c.lineWidth = 2.6;
    c.stroke();
    c.strokeStyle = gold;
    c.lineWidth = 1.2;
    c.stroke();
  }
  c.restore();
}
export function startWeather(
  canvas: HTMLCanvasElement,
  countProjects: number,
  quality: Quality,
) {
  const c = canvas.getContext("2d");
  let width = 0,
    height = 0,
    active = false,
    id = 0,
    pinned = false,
    previous = 0,
    duration = 0,
    progress = 0,
    top = 0,
    bottom = 0,
    y = 0;
  const half = new Path2D("M0 9Q-8 0 -3 -8L0 -5Z");
  const petal = new Path2D("M0 9Q-10 0 -3 -8L0 -5L3 -8Q10 1 0 9");
  function resize() {
    width = innerWidth;
    height = innerHeight;
    const dpr = Math.min(
      devicePixelRatio,
      quality.profile.ratio,
      Math.sqrt(quality.profile.pixels / (width * height)),
    );
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    c?.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function tick(now: number) {
    if (!active || document.hidden) return;
    id = 0;
    if (!pinned) quality.sample(now);
    if (!pinned && now - previous < 1000 / quality.profile.rate - 1) {
      wake();
      return;
    }

    if (!pinned) duration += Math.min(40, now - previous);
    previous = now;
    if (!c) return;
    c.clearRect(0, 0, width, height);
    const inWorld = pinned;
    const time =
      progress * 34 +
      Math.min(1, Math.max(0, top / height, 1 - bottom / height)) *
        Math.sin(duration * 0.00038) *
        2;
    const departure = smooth(0.48, 1.6, y);
    const count = Math.ceil(
      (width < 700 ? 70 : 175) * quality.profile.particles,
    );
    for (let j = 0; j < count; j++) {
      const z = ((j * 37) % 103) / 103,
        phase = tau * ((j * 0.618) % 1);
      const dx = Math.sin(phase + time * 0.62) * 0.09;
      const x = (((j * 0.317 + time * 0.035 + dx + 18) % 1.16) - 0.08) * width;
      const py =
        (((j * 0.773 + time * (0.064 + 0.07 * z) - y * (0.07 + 0.1 * z) + 100) %
          1.12) -
          0.06) *
        height;
      const inTunnel = py >= top && py <= bottom;
      if (inTunnel && j % 5 !== 0) continue;
      c.save();
      c.translate(x, py);
      c.rotate(phase + time * (1 + z));
      const size = 0.21 + z * z * (width < 700 ? 0.72 : 1.04);
      c.scale((0.12 + 0.88 * Math.abs(Math.cos(time + phase))) * size, size);
      c.globalAlpha = departure * (inTunnel ? 0.52 : 0.3 + 0.57 * z);
      c.fillStyle = inTunnel ? "#f79a41" : j % 3 === 0 ? "#bc436c" : "#dd87a2";
      c.fill(petal);
      c.fillStyle = inTunnel ? "#ffd781" : "#ffdae3";
      c.fill(half);
      c.restore();
    }
    // Guide follows the same reversible clock as the camera while pinned.
    const outside = pinned ? 0 : (top > 0 ? -top : height - bottom) / height;
    const blend = smooth(0, 0.85, Math.abs(outside));
    const flight = progress * (3.22 + Math.max(0, countProjects - 6) * 0.48);
    const phase =
      flight +
      0.18 +
      outside * 0.31 +
      Math.sin(duration * 0.00048) * 0.32 * blend;
    const angle = phase * Math.PI;
    const size = Math.min(1.12, width / 1170 + 0.18) * 1.26;
    const scale = size * (0.75 + 0.16 * Math.cos(angle * 2));
    // Turn outside the viewport so neither the horns nor tail pop into view.
    const path =
      width * 0.5 +
      (width * 0.5 + Math.max(width * 0.19, size * 170)) * Math.cos(angle);
    const lane = 0.19 + 0.033 * Math.sin(flight * 5.6);
    const cy =
      height * (lane + blend * (0.28 + 0.1 * Math.cos(phase * 3.3) - lane));
    const opacity =
      departure * (1 - smooth(0.885, 0.937, progress) * (1 - blend));
    if (opacity > 0 && path > -scale * 165 && path < width + scale * 165) {
      c.save();
      c.globalAlpha = opacity * 0.97;
      c.translate(path, cy);
      c.scale(Math.sin(angle) > 0 ? -scale : scale, scale);
      c.rotate(0.16 * Math.sin(phase * 4));
      c.translate(86, 0);
      dragon(c, flight * 20 + blend * 3 * Math.sin(duration * 0.0011));
      c.restore();
    }
    if (!inWorld && !id) id = requestAnimationFrame(tick);
    else if (inWorld) id = 0;
  }
  function wake() {
    if (active && !document.hidden && !id && y > 0.45)
      id = requestAnimationFrame(tick);
  }
  function visibility() {
    cancelAnimationFrame(id);
    id = 0;
    wake();
  }
  document.addEventListener("visibilitychange", visibility);
  return {
    enable(value: boolean) {
      active = value;
      if (!active) {
        cancelAnimationFrame(id);
        id = 0;
      } else if (y > 0.45) {
        resize();
        wake();
      }
    },
    move(p: number, a: number, b: number, enabled: boolean, pinHeight: number) {
      const wasPinned = pinned;
      pinned = a <= 0 && b >= pinHeight;
      progress = p;
      top = a;
      bottom = b;
      y = scrollY / innerHeight;
      if (
        enabled &&
        y > 0.45 &&
        (width !== innerWidth || height !== innerHeight)
      )
        resize();
      if (!enabled || y <= 0.45) {
        cancelAnimationFrame(id);
        id = 0;
        if (width) c?.clearRect(0, 0, width, height);
        return;
      }
      if (pinned) {
        cancelAnimationFrame(id);
        tick(performance.now());
      } else {
        if (wasPinned) previous = performance.now();
        wake();
      }
    },
    stop() {
      cancelAnimationFrame(id);
      document.removeEventListener("visibilitychange", visibility);
    },
  };
}
