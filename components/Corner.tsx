"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
const clock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
});
export default function Corner({
  open,
  tagline,
}: {
  open: () => void;
  tagline: string;
}) {
  const [time, set] = useState("");
  useEffect(() => {
    const tick = () => set(clock.format(new Date()));
    const initial = requestAnimationFrame(tick),
      timer = setInterval(tick, 15000);
    return () => {
      clearInterval(timer);
      cancelAnimationFrame(initial);
    };
  }, []);
  return (
    <header className="corners">
      <div>
        Bhilai, India
        <br />
        {time} IST
      </div>
      <div>
        <Link href="/about">
          Mayank Bhaskar Pathak
          <br />
          {tagline}
        </Link>
        <button title="Open menu" aria-label="Open menu" onClick={open}>
          <i />
          <i />
          <i />
        </button>
      </div>
    </header>
  );
}
