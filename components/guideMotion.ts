import type { Character } from "@/lib/guides";
import { qualityManager } from "@/lib/quality";
type State =
  | "ENTERING"
  | "IDLE"
  | "LOOKING"
  | "WALKING"
  | "TURNING"
  | "POINTING"
  | "PRESENTING"
  | "WAVING"
  | "REACTING"
  | "WAITING"
  | "EXITING"
  | "HIDDEN";
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const rad = 180 / Math.PI;
export function guideMotion(el: HTMLElement, a: Character) {
  const part = (s: string) => el.querySelector<SVGElement>("[data-" + s + "]")!;
  const joints = [-1, 1].map((s) => ({
    s,
    arm: part("arm='" + s + "'"),
    elbow: part("elbow='" + s + "'"),
    leg: part("leg='" + s + "'"),
    knee: part("knee='" + s + "'"),
    boot: part("boot='" + s + "'"),
  }));
  const body = part("body"),
    spine = part("spine"),
    head = part("head"),
    scarf = part("scarf");
  const eyes = el.querySelectorAll("[data-eye]"),
    pupils = el.querySelectorAll("[data-pupil]"),
    finger = el.querySelectorAll("[data-finger]");
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  const quality = qualityManager(() => {});
  let state: State = "HIDDEN",
    since = 0,
    frame = 0,
    timer = 0,
    settle = 0,
    last = 0,
    previousY = scrollY,
    clock = 0,
    phase = 0,
    face = 1,
    desired = 1,
    x = 0,
    y = 0,
    gx = 0,
    gy = 0,
    scale = 1,
    speed = 0,
    aim = 0,
    tilt = 0,
    arm = 0,
    turn = 0,
    wave = 0,
    scrolling = false,
    dead = false;
  let target: Element | null = null,
    focus: Element | null = null;
  const transform = (p: Element, v: string) => p.setAttribute("transform", v);
  const hidden = () =>
    document.hidden ||
    media.matches ||
    document.documentElement.dataset.motion === "off" ||
    document.documentElement.dataset.guide === "off" ||
    document.querySelector(
      "dialog[open],input:focus,textarea:focus,select:focus,[contenteditable=true]:focus",
    ) ||
    (visualViewport && visualViewport.height < innerHeight * 0.76) ||
    innerHeight < 380;
  function set(s: State) {
    if (s === state && el.dataset.pose) return;
    state = s;
    since = clock;
    el.dataset.pose = s;
  }
  function hide() {
    set("HIDDEN");
    el.style.visibility = "hidden";
    el.style.opacity = "0";
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    frame = timer = 0;
    speed = arm = wave = 0;
  }
  function wake() {
    clearTimeout(timer);
    if (!dead && !frame) frame = requestAnimationFrame(tick);
  }
  function locate() {
    if (dead || hidden()) return hide();
    const w = innerWidth,
      h = innerHeight;
    const top =
      Math.max(
        4,
        document.querySelector("header")?.getBoundingClientRect().bottom || 0,
      ) + 6;
    const all = Array.from(
      document.querySelectorAll<HTMLElement>(
        "main :is(h1,h2,h3,h4,p,a,button,form,img,summary,.stage,.eyebrow,.evidence,.media,.sim,li,pre,blockquote,[role=status]),.ask,footer,main [data-guide-target]",
      ),
    );
    const rects = all
      .map((node) => {
        const b = node.getBoundingClientRect();
        if (node.matches(".eyebrow,h2,h3,p") && b.width) {
          const r = document.createRange();
          r.selectNodeContents(node);
          const text = r.getBoundingClientRect();
          if (text.width > 0) return { node, b: text };
        }
        return { node, b };
      })
      .filter(({ b }) => b.bottom > top && b.top < h && b.width && b.height);
    const visible = rects.filter(({ b }) => b.top >= top && b.top < h * 0.9);
    const best = visible.filter(
      ({ node }) =>
        node === focus ||
        node.matches(a.targets) ||
        node.matches("h1,[data-guide-target]"),
    );
    const score = ({ node, b }: (typeof rects)[number]) =>
      node === focus
        ? -10000
        : Math.abs(b.top - h * 0.4) -
          (node.matches("a[download],.email,[aria-pressed=true],.btn.primary")
            ? 100
            : 0);
    const next = best.sort((l, r) => score(l) - score(r))[0] || visible[0];
    if (!next) return hide();
    const { node, b } = next;
    const ax = b.left + Math.min(100, b.width * 0.5),
      ay = b.top + Math.min(55, b.height * 0.5);
    // Reserve the full silhouette, including the pointing arm, along each proposed step.
    const safe = (left: number, t: number, right: number, bottom: number) =>
      left >= 0 &&
      right <= w &&
      t >= top &&
      bottom < h - 3 &&
      !rects.some(
        ({ b }) =>
          b.left < right + 3 &&
          b.right > left - 3 &&
          b.top < bottom + 4 &&
          b.bottom > t - 4,
      );
    let found = false;
    for (const size of [
      Math.min(406 * a.scale, h * 0.395, w * 0.241),
      Math.min(310, h * 0.32, w * 0.181),
      Math.min(210, h * 0.25, w * 0.35),
      Math.min(260, ((w - Math.min(w * 0.86, 1220)) / 2 - 12) / 0.735),
      Math.min(134, w * 0.32),
      Math.min(96, w * 0.245),
      76,
    ]) {
      if (size < 74) continue;
      const half = size * 0.367;
      for (const cx of [
        b.right + half + 18,
        w * 0.67,
        w * 0.8,
        Math.min(w - half - 6, w / 2 + 610 + half + 18),
        Math.max(half + 6, w / 2 - 610 - half - 18),
        w - half - 6,
        half + 6,
        b.left - half - 12,
        w * 0.74,
        w * 0.28,
      ]) {
        const base = clamp(ay - size * 0.35, top, h - size - 9);
        for (const cy of [
          base,
          top + 5,
          b.top - size - 10,
          b.bottom + 10,
          h - size - 12,
          ...rects.slice(0, 12).map((r) => r.b.bottom + 7),
        ]) {
          if (!safe(cx - half, cy, cx + half, cy + size)) continue;
          const start =
            cx > w / 2
              ? Math.min(w - half - 1, cx + size * 0.48)
              : Math.max(half + 1, cx - size * 0.48);
          const connected =
            state !== "HIDDEN" &&
            Math.abs(scale * 240 - size) < 1 &&
            safe(
              Math.min(x, cx) - half,
              Math.min(y, cy),
              Math.max(x, cx) + half,
              Math.max(y, cy) + size,
            );
          if (!connected) {
            const from = cx > ax ? cx + size * 0.78 : cx - size * 0.78;
            const open = safe(
              Math.min(cx, from) - half,
              cy,
              Math.max(cx, from) + half,
              cy + size,
            );
            x = open
              ? from
              : safe(
                    Math.min(start, cx) - half,
                    cy,
                    Math.max(start, cx) + half,
                    cy + size,
                  )
                ? start
                : cx;
            y = cy;
            face = ax > cx ? 1 : -1;
            speed = arm = wave = 0;
            set("ENTERING");
          }
          scale = size / 240;
          gx = cx;
          gy = cy;
          found = true;
          break;
        }
        if (found) break;
      }
      if (found) break;
    }
    if (!found) return hide();
    desired = ax >= gx ? 1 : -1;
    aim = clamp(
      Math.atan2(ay - gy - 101 * scale, Math.abs(ax - gx)) * rad,
      -62,
      60,
    );
    if (target !== node && state !== "ENTERING") set("LOOKING");
    target = node;
    el.dataset.target = node.tagName;
    el.style.visibility = "visible";
    el.style.opacity = "1";
    wake();
  }
  function tick(now: number) {
    frame = 0;
    if (dead || state === "HIDDEN") return;
    const delta = now - last;
    const idle = state === "IDLE" || state === "WAITING";
    if (!idle) quality.sample(now);
    if (!idle && delta < 1000 / quality.profile.rate - 1) {
      wake();
      return;
    }

    const dt = Math.min(60, delta) / 1000;
    last = now;
    clock += idle ? Math.min(0.16, delta / 1000) : dt;
    const age = clock - since;
    const dx = gx - x,
      dy = gy - y,
      d = Math.hypot(dx, dy);
    const step = 1 - Math.exp(-dt * 10);
    if (scrolling) {
      set("WAITING");
    } else if (d > 1) {
      const goal = Math.min(
        106 * a.speed * scale,
        Math.sqrt(2 * 440 * scale * d),
      );
      speed += step * (goal - speed);
      const distance = Math.min(d, speed * dt);
      x += (dx / d) * distance;
      y += (dy / d) * distance;
      phase += (distance / (scale * 34)) * Math.PI;
      if (Math.abs(dx) > 3) face = Math.sign(dx);
      set("WALKING");
    } else {
      speed *= 1 - step;
      if (face !== desired) {
        set("TURNING");
        if (turn > 0.86) {
          face = desired;
          set("LOOKING");
        }
      } else if (
        state === "ENTERING" ||
        state === "WALKING" ||
        state === "WAITING" ||
        state === "TURNING"
      )
        set("LOOKING");
      else if (state === "LOOKING" && age > 0.32)
        set(a.gesture === "WAVING" && clock < 2 ? "WAVING" : "POINTING");
      else if (state === "WAVING" && age > 1.05) set("POINTING");
      else if (state === "POINTING" && age > 1.6) set("PRESENTING");
      else if (
        (state === "PRESENTING" && age > 0.72) ||
        (state === "REACTING" && age > 1.1)
      )
        set("IDLE");
      else if (state === "IDLE" && age > 8 && a.gesture === "WAVING")
        set("WAVING");
    }
    const stride = clamp(speed / (85 * scale), 0, 1);
    turn += step * ((state === "TURNING" ? 1 : 0) - turn);
    arm +=
      step *
      ((state === "POINTING" ? 1 : state === "PRESENTING" ? 0.75 : 0) - arm);
    wave +=
      step * ((state === "WAVING" || state === "REACTING" ? 1 : 0) - wave);
    tilt += step * (aim * 0.2 - tilt);
    el.style.transform =
      "translate3d(" +
      (x - 88 * scale) +
      "px," +
      y +
      "px,0) scale(" +
      scale +
      ")";
    const lift = Math.sin(clock * 2.4) * 1.65;
    const bob = 3 * Math.abs(Math.sin(phase)) * stride;
    transform(
      body,
      "translate(0 " + bob + ") scale(" + face * (1 - 0.33 * turn) + " 1)",
    );
    transform(
      spine,
      "translate(0 " + lift + ") rotate(" + (stride * 4 + arm * 2) + " 0 146)",
    );
    transform(
      head,
      "rotate(" +
        (a.tilt + tilt + lift * 1.3 + wave * 4 * Math.sin(clock * 9)) +
        " 0 78)",
    );
    if (scarf)
      transform(scarf, "rotate(" + (stride * 26 + lift * 2) + " 0 93)");
    eyes.forEach((e) =>
      transform(
        e,
        "translate(0 56) scale(1 " +
          (clock % 3.9 < 0.11 ? 0.07 : 1) +
          ") translate(0 -56)",
      ),
    );
    pupils.forEach((e, i) =>
      transform(
        e,
        "translate(" + (i ? 1 : -1) * (arm + 1) + " " + tilt * 0.09 + ")",
      ),
    );
    for (const { s, leg, knee, boot, arm: upper, elbow } of joints) {
      const t = (phase / Math.PI + (s === 1 ? 1 : 0)) % 2;
      const foot =
        (t < 1 ? 17 - t * 34 : -17 * Math.cos((t - 1) * Math.PI)) * stride;
      const down =
        74 - bob - (t > 1 ? 11 * Math.sin((t - 1) * Math.PI) * stride : 0);
      const bend = Math.acos(clamp(Math.hypot(foot, down) / 76, 0, 1)) * rad;
      const angle = -Math.atan2(foot, down) * rad - bend;
      transform(leg, "translate(" + s * 10 + " 146) rotate(" + angle + ")");
      transform(knee, "translate(0 38) rotate(" + 2 * bend + ")");
      transform(boot, "translate(0 38) rotate(" + (-angle - 2 * bend) + ")");
      const reach = s === 1 ? arm : 0,
        salute = s === 1 ? wave : 0;
      transform(
        upper,
        "translate(" +
          s * 23 +
          " 99) rotate(" +
          (-s * 10 + foot * 1.55 + reach * (aim - 59) - salute * 54) +
          ")",
      );
      transform(
        elbow,
        "translate(0 28) rotate(" +
          (-s * 6 - reach * 24 + salute * (-86 + 17 * Math.sin(clock * 14))) +
          ")",
      );
    }
    finger.forEach((f, i) =>
      f.setAttribute(
        "visibility",
        i === 1 && arm > 0.85 ? "visible" : "hidden",
      ),
    );
    if (state === "IDLE" || state === "WAITING")
      timer = window.setTimeout(wake, quality.profile.rate === 30 ? 145 : 80);
    else wake();
  }
  function scroll() {
    const distance = scrollY - previousY;
    previousY = scrollY;
    scrolling = true;
    focus = null;
    clearTimeout(settle);
    if (
      Math.abs(distance) > 25 ||
      innerWidth < 1100 ||
      (x > innerWidth * 0.08 && x < innerWidth * 0.92)
    ) {
      set("EXITING");
      hide();
    } else if (state !== "HIDDEN") {
      set("WAITING");
      wake();
    }
    settle = window.setTimeout(() => {
      scrolling = false;
      locate();
    }, 130);
  }
  function react(e: Event) {
    const node =
      e.target instanceof Element
        ? e.target.closest("main a,main button,summary,main h3")
        : null;
    if (node === focus && e.type === "pointerover") return;
    if (node) {
      focus = node;
      set("REACTING");
      locate();
    } else if (e.type !== "pointerover") locate();
  }
  const controller = new AbortController(),
    options = { signal: controller.signal, passive: true };
  window.addEventListener("scroll", scroll, options);
  window.addEventListener("resize", locate, options);
  visualViewport?.addEventListener("resize", locate, options);
  document.addEventListener("visibilitychange", locate, options);
  for (const event of ["click", "focusin", "focusout", "pointerover", "toggle"])
    document.addEventListener(event, react, options);
  media.addEventListener("change", locate, options);
  const observer = new MutationObserver(() => {
    if (document.querySelector("form [role=status]")?.textContent)
      set("REACTING");
    locate();
  });
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-motion", "data-guide", "open", "aria-pressed"],
    subtree: true,
    childList: true,
  });
  locate();
  return () => {
    dead = true;
    controller.abort();
    observer.disconnect();
    quality.dispose();
    clearTimeout(settle);
    hide();
  };
}
