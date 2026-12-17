import { allow, parse, contact, digest, json, same } from "@/lib/server";
import { save, local } from "@/lib/store";
import { social } from "@/lib/info";
export async function POST(req: Request) {
  if (!same(req)) return json("Origin rejected.", 403);
  try {
    if (!(await allow(req, "contact", 5)))
      return json("Please wait a minute before trying again.", 429);
    const parsed = contact.safeParse(await parse(req, 18000).catch(() => null));
    if (!parsed.success)
      return json(
        "Check all fields and enter at least 10 characters in your message.",
      );
    const m = parsed.data;
    const key = digest([m.email.toLowerCase(), m.subject, m.message].join("|"));
    try {
      await save("messages", key, m, true);
    } catch (e) {
      if (
        (e as { code?: number }).code === 11000 ||
        (e as Error).message === "Duplicate"
      )
        return json("This message is already in the inbox.", 409);
      throw e;
    }
    if (local())
      return json("Saved in the local preview inbox. No email was sent.", 201);
    if (process.env.RESEND_API_KEY && process.env.RESEND_FROM) {
      const r = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: "Bearer " + process.env.RESEND_API_KEY,
          "Content-Type": "application/json",
          "Idempotency-Key": key,
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM,
          to: [social.email],
          subject: "Portfolio enquiry",
          reply_to: m.email,
          text: Object.entries(m)
            .map(([k, v]) => k + " — " + v)
            .join("\n"),
        }),
        signal: AbortSignal.timeout(6000),
      }).catch(() => null);
      if (r?.ok)
        return json(
          "Message saved and email notification accepted. Thank you!",
          201,
        );
    }
    return json(
      "Message saved in my portfolio inbox. No email notification was sent.",
      201,
    );
  } catch {
    return json("The inbox is unavailable. Please email me directly.", 503);
  }
}
