"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function SearchBar() {
  const router = useRouter();
  const [query, setQuery] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-xl">
      <div className="flex items-center gap-3 bg-cream/[0.04] border border-cream/[0.1] rounded-xl px-5 py-3.5 focus-within:border-accent/50 transition-colors">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="text-cream/30 shrink-0"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.35-4.35" />
        </svg>
        <input
          type="text"
          placeholder="Search recipes, ingredients, cuisines..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="bg-transparent border-none text-cream text-base outline-none w-full placeholder:text-cream/25"
        />
      </div>
    </form>
  );
}
