import { captionFor } from "@/lib/caption";
import { order } from "@/lib/flight";
import { cookies } from "next/headers";
import {
  allow,
  parse,
  json,
  configured,
  session,
  equal,
  login,
  schema,
  same,
  id,
} from "@/lib/server";
import { all, rows, save, remove } from "@/lib/store";
import { seed } from "@/lib/content";
import { z } from "zod";
export async function GET() {
  if (!(await session())) return json("Sign in required.", 401);
  try {
    return Response.json(
      {
        entries: await all(),
        messages: await rows("messages"),
        views: (await rows("views")).map((r) => r.data),
      },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch {
    return json("Storage unavailable.", 503);
  }
}
export async function POST(req: Request) {
  if (!same(req)) return json("Origin rejected.", 403);
  try {
    const { action, value } = z
      .object({ action: z.string(), value: z.unknown() })
      .parse(await parse(req, 85000));
    if (action === "login") {
      if (!configured())
        return json("Configure ADMIN_SECRET with at least 32 characters.", 503);
      if (!(await allow(req, "login", 5)))
        return json("Try again in a minute.", 429);
      if (typeof value !== "string" || !equal(value, process.env.ADMIN_SECRET!))
        return json("Sign in failed.", 401);
      await login();
      return json("Signed in.", 200);
    }
    if (!(await session())) return json("Sign in required.", 401);
    if (action === "logout") {
      (await cookies()).delete("mbp_session");
      return json("Signed out.", 200);
    }
    if (action === "save") {
      const e = schema.parse(value);
      delete e.timelineCaption;
      if (e.kind === "Project" && e.published && !order.includes(e.id))
        e.timelineCaption = await captionFor(e.summary);
      await save("content", e.id, e);
    } else if (action === "delete") {
      const key = id.parse(value);
      const base = seed.find((e) => e.id === key);
      if (base) await save("content", key, { ...base, published: false });
      else await remove("content", key);
    } else if (action === "discard") {
      await remove(
        "messages",
        z
          .string()
          .regex(/^[a-f0-9]{64}$/)
          .parse(value),
      );
    } else return json("Unknown action");
    return json("Updated.", 200);
  } catch (e) {
    return e instanceof z.ZodError
      ? json("Check field lengths, slug and media path.")
      : json("Unable to update storage.", 503);
  }
}
