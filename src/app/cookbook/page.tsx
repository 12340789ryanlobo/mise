"use client";

import { useEffect, useState } from "react";
import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import RecipeCard from "@/components/RecipeCard";
import type { SavedRecipe } from "@/lib/types";

export default function CookbookPage() {
  const { isSignedIn, isLoaded } = useUser();
  const router = useRouter();
  const [recipes, setRecipes] = useState<SavedRecipe[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isLoaded && !isSignedIn) {
      router.push("/sign-in");
      return;
    }
    if (isSignedIn) {
      fetch("/api/cookbook")
        .then((r) => r.json())
        .then((data) => setRecipes(data.recipes || []))
        .finally(() => setLoading(false));
    }
  }, [isSignedIn, isLoaded, router]);

  if (!isLoaded || loading) {
    return <div className="flex items-center justify-center min-h-[60vh] text-muted">Loading...</div>;
  }

  return (
    <main className="min-h-screen">
      <div className="px-12 pt-10 mb-8">
        <p className="text-xs uppercase tracking-[3px] text-accent font-semibold mb-3">Your Collection</p>
        <h1 className="font-serif text-4xl font-bold">Cookbook</h1>
        <p className="text-sm text-muted mt-2">{recipes.length} saved recipes</p>
      </div>

      {recipes.length === 0 ? (
        <div className="px-12 py-20 text-center">
          <p className="text-cream/40 text-lg mb-4">Your cookbook is empty</p>
          <a href="/explore" className="text-accent text-sm hover:underline">
            Browse recipes to get started →
          </a>
        </div>
      ) : (
        <div className="px-12 grid grid-cols-4 gap-6 pb-20">
          {recipes.map((r) => (
            <RecipeCard
              key={r.id}
              recipe={{
                id: r.recipe_id,
                name: r.recipe_name,
                thumbnail: r.recipe_thumbnail,
                area: r.area,
                difficulty: r.difficulty as "easy" | "medium" | "advanced",
              }}
            />
          ))}
        </div>
      )}
    </main>
  );
}
