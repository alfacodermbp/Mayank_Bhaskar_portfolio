import { directory } from "@/lib/store";
import { readFile } from "node:fs/promises";
import { GridFSBucket } from "mongodb";
import { local, database, published } from "@/lib/store";
import { session } from "@/lib/server";
export async function GET(
  req: Request,
  { params }: { params: Promise<{ key: string }> },
) {
  const { key } = await params;
  if (
    !/^[a-f0-9-]{36}$/.test(key) ||
    (!(await published()).some((e) => e.image === "/media/" + key) &&
      !(await session()))
  )
    return new Response(null, { status: 404 });
  try {
    let data: Buffer;
    if (local()) data = await readFile(directory + "/media/" + key);
    else {
      const chunks = [];
      for await (const chunk of new GridFSBucket(
        await database(),
      ).openDownloadStreamByName(key))
        chunks.push(chunk);
      data = Buffer.concat(chunks);
    }
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return new Response(null, { status: 404 });
  }
}
