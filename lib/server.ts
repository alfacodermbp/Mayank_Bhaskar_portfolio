import {
  createHash,
  createHmac,
  timingSafeEqual,
  randomUUID,
} from "node:crypto";
import { cookies } from "next/headers";
import { local, database } from "./store";
import { z } from "zod";
import { kinds } from "./content";
export const digest = (v: string) =>
  createHash("sha256").update(v).digest("hex");
export const json = (message: string, status = 400) =>
  Response.json({ message }, { status });
export function same(req: Request) {
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (!origin || !host) return false;
  const localHost = /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host);
  return (
    origin === "https://" + host || (localHost && origin === "http://" + host)
  );
}
export async function parse(req: Request, max = 32000) {
  const reader = req.body?.getReader();
  if (!reader) throw Error();
  const buffers = [];
  let n = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    n += value.byteLength;
    if (n > max) {
      await reader.cancel();
      throw Error();
    }
    buffers.push(value);
  }
  return JSON.parse(Buffer.concat(buffers).toString("utf8")) as unknown;
}
const buckets = new Map<string, number>();
export async function allow(req: Request, scope: string, limit: number) {
  const minute = Math.floor(Date.now() / 60000);
  const key =
    scope +
    ":" +
    minute +
    ":" +
    digest(
      process.env.VERCEL
        ? req.headers.get("x-vercel-forwarded-for") || "shared"
        : "shared",
    );
  if (process.env.MONGODB_URI) {
    const col = (await database()).collection<{
      _id: string;
      count: number;
      expiry: Date;
    }>("limits");
    await col.createIndex({ expiry: 1 }, { expireAfterSeconds: 0 });
    const row = await col.findOneAndUpdate(
      { _id: key },
      {
        $inc: { count: 1 },
        $setOnInsert: { expiry: new Date(Date.now() + 120000) },
      },
      { upsert: true, returnDocument: "after" },
    );
    return !!row && row.count <= limit;
  }
  if (buckets.size > 500) buckets.clear();
  const n = (buckets.get(key) || 0) + 1;
  buckets.set(key, n);
  return n <= limit;
}
const sign = (v: string) =>
  createHmac("sha256", process.env.ADMIN_SECRET || "")
    .update(v)
    .digest("hex");
export const configured = () =>
  !!process.env.ADMIN_SECRET && process.env.ADMIN_SECRET.length >= 32;
export const equal = (a: string, b: string) =>
  timingSafeEqual(Buffer.from(digest(a)), Buffer.from(digest(b)));
export async function session() {
  const token = (await cookies()).get("mbp_session")?.value;
  if (
    !token ||
    !configured() ||
    !/^\d{13}\.[a-f0-9-]{36}\.[a-f0-9]{64}$/.test(token)
  )
    return false;
  const [expires, nonce, signature] = token.split(".");
  return (
    Number(expires) > Date.now() &&
    !!signature &&
    equal(signature, sign(expires + "." + nonce))
  );
}
export async function login() {
  const value = Date.now() + 3600000 + "." + randomUUID();
  (await cookies()).set("mbp_session", value + "." + sign(value), {
    httpOnly: true,
    secure: !local() && process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 3600,
  });
}
const short = z.string().trim().min(1).max(120);
export const contact = z
  .object({
    name: short,
    email: z.email().max(254),
    organisation: z.string().max(120).optional(),
    opportunity: z.string().max(120).optional(),
    subject: short,
    message: z.string().trim().min(10).max(3000),
    website: z.literal("").optional(),
  })
  .strict();
export const id = z.string().regex(/^[a-z0-9-]{1,80}$/);
export const schema = z
  .object({
    id,
    kind: z.enum(kinds),
    title: short,
    summary: z.string().max(1200),
    category: z.string().max(100),
    body: z.string().max(18000),
    tags: z.string().max(600),
    repo: z.string().regex(/^[\w.-]{0,150}$/),
    image: z.string().regex(/^(?:\/media\/[a-f0-9-]{36})?$/),
    published: z.boolean(),
    timelineCaption: z.string().max(90).optional(),
  })
  .strict();
