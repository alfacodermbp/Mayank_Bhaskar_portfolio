import { links } from "@/lib/info";
import { published, local, database, rows, save } from "@/lib/store";
import { destination } from "@/lib/content";
import { same } from "@/lib/server";
export async function POST(req: Request) {
  if (!same(req) || Number(req.headers.get("content-length") || Infinity) > 140)
    return new Response(null, { status: 403 });
  try {
    const path = await req.text();
    if (
      Object.values(links).includes(path) ||
      (await published()).some((e) => destination(e) === path)
    ) {
      if (local()) {
        const prev = (await rows("views")).find(
          (r) => r._id === "views:" + path,
        );
        await save("views", path, {
          path,
          count: String(
            Number((prev?.data as { count: string })?.count || 0) + 1,
          ),
        });
      } else if (process.env.MONGODB_URI)
        await (
          await database()
        )
          .collection("portfolio")
          .updateOne(
            { group: "views", "data.path": path },
            { $inc: { "data.count": 1 } },
            { upsert: true },
          );
    }
  } catch {}
  return new Response(null, { status: 204 });
}
