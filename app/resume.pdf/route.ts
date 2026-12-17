import { PDFDocument, StandardFonts, rgb, PDFName, PDFString } from "pdf-lib";
import { published } from "@/lib/store";
import { sections, tech } from "@/lib/content";
import { social } from "@/lib/info";
export async function GET() {
  const data = await published();
  const pdf = await PDFDocument.create(),
    regular = await pdf.embedFont(StandardFonts.Helvetica),
    bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  let page = pdf.addPage([595, 842]),
    y = 787;
  const ink = rgb(0.07, 0.12, 0.22),
    blue = rgb(0.1, 0.26, 0.65);
  function line(value: string, size = 10, font = regular, color = ink) {
    const text = value.replace(/[^\x20-\x7e–—’·]/g, " ");
    let current = "";
    function emit() {
      if (y < 48) {
        page = pdf.addPage([595, 842]);
        y = 787;
      }
      page.drawText(current, { x: 48, y, size, font, color });
      y -= size * 1.35;
      current = "";
    }
    for (const w of text.split(/\s+/)) {
      const next = current ? current + " " + w : w;
      if (font.widthOfTextAtSize(next, size) > 495) emit();
      current += (current ? " " : "") + w;
    }
    emit();
  }
  line("Mayank Bhaskar Pathak", 24, bold);
  line("AI & ML Engineering Student  /  Software Developer  /  India", 12);
  y -= 4;
  for (const [title, url, x] of [
    [social.email, "mailto:" + social.email, 48],
    ["GitHub", social.github, 240],
    ["LinkedIn", social.linkedin, 312],
  ] as const) {
    page.drawText(title, { x, y, size: 10, font: regular, color: blue });
    page.node.addAnnot(
      pdf.context.register(
        pdf.context.obj({
          Type: "Annot",
          Subtype: "Link",
          Rect: [x, y - 2, x + regular.widthOfTextAtSize(title, 10), y + 11],
          Border: [0, 0, 0],
          A: { Type: "Action", S: PDFName.of("URI"), URI: PDFString.of(url) },
        }),
      ),
    );
  }
  y -= 30;
  line("TECHNICAL SKILLS", 11, bold, blue);
  line(tech(data).join(", "));
  for (const [title, list] of sections(data)) {
    if (!list.length) continue;
    y -= 14;
    line(title.toUpperCase(), 11, bold, blue);
    for (const e of list) {
      y -= 5;
      line(e.title + "  /  " + e.category, 10.5, bold);
      line(e.summary);
      if (e.tags) line(e.tags, 9, regular, blue);
    }
  }
  return new Response(Buffer.from(await pdf.save()), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="Mayank-Bhaskar-Pathak.pdf"',
    },
  });
}
