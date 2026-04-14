"use client";

import { useState } from "react";
import RecipeCard from "./RecipeCard";
import type { RecipePreview } from "@/lib/types";

const LEVELS = ["All", "Easy", "Medium", "Advanced"] as const;

export default function DifficultyFilter({ recipes }: { recipes: RecipePreview[] }) {
  const [selected, setSelected] = useState<string>("All");

  const filtered = selected === "All"
    ? recipes
    : recipes.filter((r) => r.difficulty === selected.toLowerCase());

  return (
    <>
      <div className="px-12 flex gap-2 mb-8">
        <span className="text-xs uppercase tracking-[2px] text-cream/30 font-semibold mr-2 self-center">
          Difficulty
        </span>
        {LEVELS.map((level) => (
          <button
            key={level}
            onClick={() => setSelected(level)}
            className={`px-4 py-1.5 rounded-full text-xs transition-all ${
              selected === level
                ? "bg-accent border-accent text-cream"
                : "bg-cream/[0.04] border border-cream/[0.1] text-cream/55 hover:border-accent/40 hover:text-cream"
            }`}
          >
            {level}
          </button>
        ))}
      </div>
      <div className="px-12 grid grid-cols-4 gap-6 mb-16">
        {filtered.map((r) => (
          <RecipeCard key={r.id} recipe={r} />
        ))}
        {filtered.length === 0 && (
          <p className="text-muted col-span-4 text-center py-8">No {selected.toLowerCase()} recipes found</p>
        )}
      </div>
    </>
  );
}
