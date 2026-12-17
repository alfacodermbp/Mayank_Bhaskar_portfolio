import "@fontsource/anton/latin-400.css";
import "@fontsource-variable/manrope/index.css";
import "./style.css";
import "./poster.css";
import { published } from "@/lib/store";
import Nav from "@/components/Nav";
export const metadata = {
  metadataBase: new URL(process.env.SITE_URL || "https://mayankbhaskar.cv"),
  title: {
    default: "Mayank Bhaskar Pathak | AI & ML Developer",
    template: "%s | Mayank Bhaskar Pathak",
  },
  description:
    "Explore Mayank Bhaskar Pathak’s AI projects, software engineering work, hackathons and technology community contributions.",
};
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{const d=document.documentElement.dataset;d.guide=localStorage.guide||'on';d.quality=localStorage.quality||'auto';d.theme=localStorage.theme||'auto';d.motion=localStorage.motion||'auto';if(!sessionStorage.seen)d.intro='yes';sessionStorage.seen=1}catch{}`,
          }}
        />
        <a className="skip" href="#main">
          Skip to content
        </a>
        <Nav
          tagline={
            (await published()).find((e) => e.kind === "Settings")?.title ||
            "Tech Curious Guy"
          }
        />
        <main id="main">{children}</main>
      </body>
    </html>
  );
}
