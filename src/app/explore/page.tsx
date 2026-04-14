"use client";

import { useEffect, useState, useRef, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import RecipeCard from "@/components/RecipeCard";
import type { Recipe } from "@/lib/types";

const CATEGORIES = ["All", "Beef", "Chicken", "Seafood", "Pasta", "Dessert", "Vegetarian", "Breakfast", "Side", "Lamb", "Goat", "Starter"];
const DIFFICULTIES = ["All", "Easy", "Medium", "Advanced"];
const LETTERS = "abcdefghijklmnopqrstuvwxyz".split("");

function ExploreContent() {
  const searchParams = useSearchParams();
  const areaParam = searchParams.get("area");

  const [allRecipes, setAllRecipes] = useState<Recipe[]>([]);
  const [letterIndex, setLetterIndex] = useState(0);
  const [category, setCategory] = useState("All");
  const [difficulty, setDifficulty] = useState("All");
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [exhausted, setExhausted] = useState(false);

  const seenIds = useRef(new Set<string>());
  const observerRef = useRef<HTMLDivElement>(null);

  const fetchBatch = useCallback(async (startIndex: number): Promise<{ recipes: Recipe[]; nextIndex: number }> => {
    const newRecipes: Recipe[] = [];
    let idx = startIndex;

    while (newRecipes.length < 12 && idx < LETTERS.length) {
      const letter = LETTERS[idx];
      try {
        const res = await fetch(`/api/recipes/letter?l=${letter}`);
        const data = await res.json();
        for (const r of (data.recipes || []) as Recipe[]) {
          if (!seenIds.current.has(r.id)) {
            seenIds.current.add(r.id);
            newRecipes.push(r);
          }
        }
      } catch {
        // skip failed letters
      }
      idx++;
    }

    return { recipes: newRecipes, nextIndex: idx };
  }, []);

  const fetchAreaRecipes = useCallback(async (area: string) => {
    const res = await fetch(`/api/recipes/search?q=${encodeURIComponent(area)}`);
    const data = await res.json();
    return (data.recipes || []) as Recipe[];
  }, []);

  // Initial load
  useEffect(() => {
    setInitialLoading(true);
    seenIds.current.clear();
    setAllRecipes([]);
    setLetterIndex(0);
    setExhausted(false);

    if (areaParam) {
      fetchAreaRecipes(areaParam).then((recipes) => {
        for (const r of recipes) seenIds.current.add(r.id);
        setAllRecipes(recipes);
        setInitialLoading(false);
        setExhausted(true);
      });
    } else {
      fetchBatch(0).then(({ recipes, nextIndex }) => {
        setAllRecipes(recipes);
        setLetterIndex(nextIndex);
        setInitialLoading(false);
        if (nextIndex >= LETTERS.length) setExhausted(true);
      });
    }
  }, [areaParam, fetchBatch, fetchAreaRecipes]);

  const loadMore = useCallback(async () => {
    if (loading || exhausted || areaParam) return;
    setLoading(true);
    const { recipes, nextIndex } = await fetchBatch(letterIndex);
    setAllRecipes((prev) => [...prev, ...recipes]);
    setLetterIndex(nextIndex);
    if (nextIndex >= LETTERS.length) setExhausted(true);
    setLoading(false);
  }, [loading, exhausted, letterIndex, areaParam, fetchBatch]);

  // Intersection observer for infinite scroll
  useEffect(() => {
    const el = observerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) loadMore();
      },
      { rootMargin: "400px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [loadMore]);

  const filtered = allRecipes.filter((r) => {
    if (category !== "All" && r.category !== category) return false;
    if (difficulty !== "All" && r.difficulty !== difficulty.toLowerCase()) return false;
    return true;
  });

  return (
    <main className="min-h-screen">
      {/* Header */}
      <div className="px-12 pt-10 pb-2">
        <p className="text-xs uppercase tracking-[3px] text-accent font-semibold mb-3">
          {areaParam ? areaParam : "Discover"}
        </p>
        <h1 className="font-serif text-4xl font-bold tracking-tight">
          {areaParam ? `${areaParam} Recipes` : "Explore Recipes"}
        </h1>
        <p className="text-sm text-muted mt-2">
          {areaParam
            ? `${filtered.length} recipes`
            : "Keep scrolling — there's always more to discover"}
        </p>
      </div>

      {/* Sticky filter bar */}
      <div className="px-12 py-4 flex items-center gap-6 border-b border-border sticky top-0 bg-dark/90 backdrop-blur-lg z-40">
        <div className="flex items-center gap-2">
          <span className="text-xs uppercase tracking-[2px] text-cream/30 font-semibold mr-1">Category</span>
          <div className="flex gap-1.5 overflow-x-auto">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs whitespace-nowrap transition-all ${
                  category === cat
                    ? "bg-accent text-cream"
                    : "bg-cream/[0.04] border border-cream/[0.1] text-cream/55 hover:border-accent/40 hover:text-cream"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
        <div className="w-px h-6 bg-cream/[0.08]" />
        <div className="flex items-center gap-2">
          <span className="text-xs uppercase tracking-[2px] text-cream/30 font-semibold mr-1">Difficulty</span>
          {DIFFICULTIES.map((d) => (
            <button
              key={d}
              onClick={() => setDifficulty(d)}
              className={`px-3.5 py-1.5 rounded-full text-xs transition-all ${
                difficulty === d
                  ? "bg-accent text-cream"
                  : "bg-cream/[0.04] border border-cream/[0.1] text-cream/55 hover:border-accent/40 hover:text-cream"
              }`}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {/* Recipe grid */}
      {initialLoading ? (
        <div className="flex items-center justify-center h-64 text-muted">
          <div className="text-center">
            <div className="w-8 h-8 border-2 border-accent/30 border-t-accent rounded-full animate-spin mx-auto mb-4" />
            Loading recipes...
          </div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex items-center justify-center h-64 text-muted">
          No recipes match your filters
        </div>
      ) : (
        <>
          <div className="px-12 pt-8 grid grid-cols-4 gap-6">
            {filtered.map((r) => (
              <RecipeCard
                key={r.id}
                recipe={{
                  id: r.id,
                  name: r.name,
                  thumbnail: r.thumbnail,
                  area: r.area,
                  difficulty: r.difficulty,
                }}
              />
            ))}
          </div>

          {/* Infinite scroll trigger */}
          <div ref={observerRef} className="h-20 flex items-center justify-center">
            {loading && (
              <div className="flex items-center gap-3 text-muted text-sm">
                <div className="w-5 h-5 border-2 border-accent/30 border-t-accent rounded-full animate-spin" />
                Loading more...
              </div>
            )}
            {exhausted && !loading && (
              <p className="text-cream/20 text-sm py-8">You've seen them all!</p>
            )}
          </div>
        </>
      )}

      <div className="h-8" />
    </main>
  );
}

export default function ExplorePage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-screen text-muted">Loading...</div>
    }>
      <ExploreContent />
    </Suspense>
  );
}
