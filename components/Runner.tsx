import { useEffect, useRef } from "react";
export default function Runner() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!,
      fine = matchMedia("(hover:hover) and (pointer:fine)");
    let frame = 0,
      x = 0,
      y = 0,
      dir = 1,
      rest = 0;
    function position(left: number, top: number) {
      el.style.transform = "translate3d(" + left + "px," + top + "px,0)";
    }
    function settle() {
      el.classList.remove("running");
      if (el.hidden) return;
      const guard =
        "h1,h2,h3,h4,p,a,button,summary,form,img,header,footer,.stage,.eyebrow";
      for (const [dx, dy] of [
        [18, 10],
        [18, -84],
        [-92, 10],
        [-92, -84],
        [0, 40],
        [0, -112],
      ]) {
        const left = x + dx,
          top = y + dy;
        if (
          left < 0 ||
          top < 0 ||
          left + 72 > innerWidth ||
          top + 72 > innerHeight
        )
          continue;
        if (
          [
            [36, 36],
            [12, 16],
            [60, 16],
            [12, 57],
            [60, 57],
          ].some(([u, v]) =>
            document.elementFromPoint(left + u, top + v)?.closest(guard),
          )
        )
          continue;
        position(left, top);
        return;
      }
      el.style.opacity = "0";
    }
    function draw() {
      frame = 0;
      el.style.transform =
        "translate3d(" +
        (x + (x > innerWidth - 100 ? -92 : 18)) +
        "px," +
        (y + (y > innerHeight - 90 ? -84 : 10)) +
        "px,0)";
      el.style.setProperty("--direction", String(dir));
      el.style.opacity = "1";
      el.classList.add("running");
      clearTimeout(rest);
      rest = window.setTimeout(settle, 180);
    }
    function hide() {
      clearTimeout(rest);
      el.hidden = true;
      cancelAnimationFrame(frame);
      frame = 0;
    }
    function move(e: PointerEvent) {
      if (
        !fine.matches ||
        e.pointerType !== "mouse" ||
        (e.target as Element).closest(
          "input,textarea,select,dialog,form,[contenteditable=true]",
        )
      )
        return hide();
      if (Math.abs(e.clientX - x) > 2) dir = e.clientX > x ? 1 : -1;
      x = e.clientX;
      y = e.clientY;
      el.hidden = false;
      el.classList.toggle(
        "greet",
        !!(e.target as Element).closest("a,button,summary"),
      );
      if (!frame) frame = requestAnimationFrame(draw);
    }
    const ctrl = new AbortController(),
      opts = { passive: true, signal: ctrl.signal };
    window.addEventListener("pointermove", move, opts);
    document.addEventListener("pointerleave", hide, opts);
    window.addEventListener("blur", hide, opts);
    window.addEventListener("scroll", hide, opts);
    return () => {
      ctrl.abort();
      clearTimeout(rest);
      hide();
    };
  }, []);
  return (
    <div hidden className="runner" ref={ref} aria-hidden="true">
      <svg
        viewBox="0 0 80 80"
        fill="#281b29"
        stroke="#291926"
        strokeWidth="2"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <g className="runnerPose">
          <path
            className="runnerSilk"
            fill="#c21932"
            d="M49 32Q30 37 22 22L5 22L12 28L5 31Q21 28 26 36L13 39L20 44Q29 44 44 38Z"
          />
          <g fill="none" strokeWidth="8">
            <path className="strideA" d="M40 52L32 64L24 59" />
            <path className="strideB" d="M42 52L53 60L49 72" />
          </g>
          <path fill="#392637" d="M39 30L53 34L48 47L54 57L34 54L26 57Z" />
          <path stroke="#ffbc41" d="M36 46L49 49M35 49L47 52" />
          <path fill="#ffcf98" d="M36 17Q36 33 48 35L59 31L60 16Z" />
          <path d="M34 32L29 24L22 20L29 19L23 11L34 14L32 5L42 10L45 2L50 9L64 5L58 13L68 16L57 21L56 17L48 25L48 18Z" />
          <path
            fill="none"
            stroke="#915044"
            d="M32 16L39 18L37 13L45 16L47 12"
          />
          <path d="M52 24L57 23M54 25L55 26" />
          <path fill="#d51f35" d="M32 27L54 32L52 39L36 35Z" />
          <path fill="none" strokeWidth="6" d="M39 38L29 43L24 50" />
          <g className="runnerArm">
            <path strokeWidth="7" fill="none" d="M48 39L57 47L66 40" />
            <circle cx="67" cy="39" r="3.7" fill="#ffce9b" />
          </g>
        </g>
      </svg>
    </div>
  );
}
