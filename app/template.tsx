"use client";
import { Threads } from "@/components/Hero";
import { usePathname } from "next/navigation";
export default function Template({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  return (
    <div>
      {path !== "/" && (
        <div className="pageThreads" aria-hidden="true">
          <Threads />
        </div>
      )}
      {children}
    </div>
  );
}
