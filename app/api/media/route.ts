import { directory } from "@/lib/store";
import sharp from "sharp";
import { randomUUID } from "node:crypto";
import { GridFSBucket } from "mongodb";
import { mkdir, writeFile } from "node:fs/promises";
import { local, database } from "@/lib/store";
import { session, same, json } from "@/lib/server";
export async function POST(req: Request) {
  if (!same(req) || !(await session())) return json("Sign in required.", 401);
  if (
    !["image/png", "image/jpeg", "image/webp"].includes(
      req.headers.get("content-type") || "",
    ) ||
    Number(req.headers.get("content-length") || Infinity) > 4000000
  )
    return json("Use JPEG, PNG or WebP under 4 MB.");
  try {
    const source = sharp(Buffer.from(await req.arrayBuffer()), {
      limitInputPixels: 24000000,
    });
    if (
      !["jpeg", "png", "webp"].includes((await source.metadata()).format || "")
    )
      return json("Invalid format.");
    const data = await source
      .rotate()
      .resize({ width: 1800, withoutEnlargement: true })
      .webp({ quality: 86 })
      .toBuffer();
    const key = randomUUID();
    if (local()) {
      await mkdir(directory + "/media", { recursive: true });
      await writeFile(directory + "/media/" + key, data);
    } else {
      const stream = new GridFSBucket(await database()).openUploadStream(key);
      await new Promise<void>((resolve, reject) => {
        stream.on("error", reject);
        stream.on("finish", () => resolve());
        stream.end(data);
      });
    }
    return Response.json({ image: "/media/" + key });
  } catch {
    return json("Upload failed. Check the image and storage.");
  }
}
