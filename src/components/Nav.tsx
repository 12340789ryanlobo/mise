"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Show, UserButton } from "@clerk/nextjs";

export default function Nav() {
  const pathname = usePathname();

  return (
    <nav className="flex items-center justify-between px-12 py-5 border-b border-border">
      <Link href="/" className="font-serif text-2xl font-bold tracking-tight">
        saveur<span className="text-accent">.</span>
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
        <Show when="signed-in">
          <Link
            href="/preferences"
            className={pathname === "/preferences" ? "text-cream" : "text-muted hover:text-cream transition-colors"}
          >
            Preferences
          </Link>
        </Show>
      </div>
      <div className="flex gap-3 items-center">
        <Show when="signed-out">
          <Link
            href="/sign-in"
            className="border border-cream/15 text-cream px-4 py-2 rounded-lg text-sm hover:border-cream/30 transition-colors"
          >
            Sign in
          </Link>
          <Link
            href="/sign-up"
            className="bg-accent text-cream px-4 py-2 rounded-lg text-sm hover:bg-accent-hover transition-colors"
          >
            Sign up
          </Link>
        </Show>
        <Show when="signed-in">
          <UserButton />
        </Show>
      </div>
    </nav>
  );
}
