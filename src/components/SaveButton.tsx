"use client";

import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Recipe } from "@/lib/types";

export default function SaveButton({
  recipe,
  initialSaved = false,
  className = "",
}: {
  recipe: Pick<Recipe, "id" | "name" | "thumbnail" | "category" | "area" | "difficulty">;
  initialSaved?: boolean;
  className?: string;
}) {
  const { isSignedIn } = useUser();
  const router = useRouter();
  const [saved, setSaved] = useState(initialSaved);
  const [loading, setLoading] = useState(false);

  async function toggle() {
    if (!isSignedIn) {
      router.push("/sign-in");
      return;
    }

    setLoading(true);
    setSaved(!saved);

    const res = await fetch("/api/cookbook", {
      method: saved ? "DELETE" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        recipe_id: recipe.id,
        recipe_name: recipe.name,
        recipe_thumbnail: recipe.thumbnail,
        category: recipe.category,
        area: recipe.area,
        difficulty: recipe.difficulty,
      }),
    });

    if (!res.ok) setSaved(saved);
    setLoading(false);
  }

  return (
    <button
      onClick={toggle}
      disabled={loading}
      className={`${className} transition-all`}
      aria-label={saved ? "Remove from cookbook" : "Save to cookbook"}
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill={saved ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="2"
        className={saved ? "text-accent" : "text-cream"}
      >
        <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
      </svg>
    </button>
  );
}
