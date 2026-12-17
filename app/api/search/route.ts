import { published } from "@/lib/store";
import { documents } from "@/lib/search";
export async function GET() {
  return Response.json(documents(await published()));
}
