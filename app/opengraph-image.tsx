import { ImageResponse } from "next/og";
import sharp from "sharp";
export const size = { width: 1200, height: 630 };
export default async function Image() {
  const bg = await sharp("public/sky.webp").resize(1200).png().toBuffer();
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: 85,
        width: "100%",
        height: "100%",
        background: "#08090D",
        color: "white",
        fontSize: 94,
        fontWeight: 700,
      }}
    >
      <img
        alt=""
        src={"data:image/png;base64," + bg.toString("base64")}
        width={1200}
        height={675}
        style={{ position: "absolute", left: 0, top: 0 }}
      />
      <div style={{ display: "flex", width: 740 }}>Mayank Bhaskar Pathak</div>
      <div style={{ fontSize: 38, color: "#97eaff" }}>
        AI & ML · Software Developer
      </div>
    </div>,
    size,
  );
}
