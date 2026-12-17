import Runner from "./Runner";
import { useEffect, useRef } from "react";
import { character } from "@/lib/guides";
import GuideArt from "./GuideArt";
import { guideMotion } from "./guideMotion";
import "./guide.css";
export default function Guide({ route }: { route: string }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => guideMotion(root.current!, character(route)), [route]);
  const actor = character(route);
  return (
    <>
      <Runner />
      <div
        className="pageGuide"
        ref={root}
        aria-hidden="true"
        data-character={actor.name}
      >
        <GuideArt actor={actor} />
      </div>
    </>
  );
}
