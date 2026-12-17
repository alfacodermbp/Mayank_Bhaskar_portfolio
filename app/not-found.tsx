import GuideSlot from "@/components/GuideSlot";
import Link from "next/link";
export default function Missing() {
  return (
    <div className="page wrap">
      <GuideSlot route="/missing" />
      <div className="eyebrow">404 / Off course</div>
      <h1>This page is out of orbit.</h1>
      <Link className="btn primary" href="/">
        Return home ↗
      </Link>
    </div>
  );
}
