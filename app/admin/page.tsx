import Admin from "@/components/Admin";
import { session } from "@/lib/server";
export const metadata = {
  title: "Administration",
  robots: { index: false, follow: false },
};
export default async function Page() {
  return (
    <div className="page wrap admin">
      <h1>Portfolio studio</h1>
      <Admin signed={await session()} />
    </div>
  );
}
