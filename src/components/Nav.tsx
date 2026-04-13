"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Nav() {
  const pathname = usePathname();

  return (
    <nav className="flex items-center justify-between px-12 py-5 border-b border-border">
      <Link href="/" className="font-serif text-2xl font-bold tracking-tight">
        mise<span className="text-accent">.</span>
      </Link>
      <div className="flex gap-8 text-sm">
        <Link
          href="/explore"
          className={pathname === "/explore" ? "text-cream" : "text-muted hover:text-cream transition-colors"}
        >
          Explore
        </Link>
        <Link
          href="/cookbook"
          className={pathname === "/cookbook" ? "text-cream" : "text-muted hover:text-cream transition-colors"}
        >
          Cookbook
        </Link>
      </div>
      <div className="flex gap-3 items-center">
        {/* Clerk buttons added later */}
      </div>
    </nav>
  );
}
