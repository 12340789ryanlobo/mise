"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import DifficultyBadge from "@/components/DifficultyBadge";
import CategoryPills from "@/components/CategoryPills";
import type { Recipe } from "@/lib/types";

const CATEGORIES = ["All", "Beef", "Chicken", "Seafood", "Pasta", "Dessert", "Vegetarian", "Breakfast", "Side"];
const DIFFICULTIES = ["All", "Easy", "Medium", "Advanced"];

export default function ExplorePage() {
  return (
    <Suspense fallback={<div className="flex items-center justify-center h-96 text-muted">Loading...</div>}>
      <ExploreContent />
    </Suspense>
  );
}

function ExploreContent() {
  const searchParams = useSearchParams();
  const areaParam = searchParams.get("area");

  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [index, setIndex] = useState(0);
  const [category, setCategory] = useState("All");
  const [difficulty, setDifficulty] = useState("All");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const url = areaParam
      ? `/api/recipes/search?q=${encodeURIComponent(areaParam)}`
      : "/api/recipes/random";
    fetch(url)
      .then((r) => r.json())
      .then((data) => {
        setRecipes(data.recipes || []);
        setIndex(0);
      })
      .finally(() => setLoading(false));
  }, [areaParam]);

  const filtered = recipes.filter((r) => {
    if (category !== "All" && r.category !== category) return false;
    if (difficulty !== "All" && r.difficulty !== difficulty.toLowerCase()) return false;
    return true;
  });

  const current = filtered[index];

  function prev() { setIndex((i) => Math.max(0, i - 1)); }
  function next() { setIndex((i) => Math.min(filtered.length - 1, i + 1)); }

  return (
    <main className="min-h-screen">
      {/* Filter bar */}
      <div className="px-12 py-6 border-b border-border flex items-center gap-6">
        <span className="text-xs uppercase tracking-[2px] text-cream/35 font-semibold">
          {areaParam ? areaParam : "Browsing"}
        </span>
        <CategoryPills categories={CATEGORIES} selected={category} onSelect={(c) => { setCategory(c); setIndex(0); }} />
      </div>
      <div className="px-12 py-3 flex items-center gap-3">
        <span className="text-xs uppercase tracking-[2px] text-cream/35 font-semibold">Difficulty</span>
        {DIFFICULTIES.map((d) => (
          <button
            key={d}
            onClick={() => { setDifficulty(d); setIndex(0); }}
            className={`px-4 py-1.5 rounded-full text-xs transition-all ${
              difficulty === d
                ? "bg-accent border-accent text-cream"
                : "bg-cream/[0.04] border border-cream/[0.1] text-cream/55 hover:border-accent/40 hover:text-cream"
            }`}
          >
            {d}
          </button>
        ))}
      </div>

      {/* Featured card */}
      {loading ? (
        <div className="flex items-center justify-center h-96 text-muted">Loading...</div>
      ) : !current ? (
        <div className="flex items-center justify-center h-96 text-muted">No recipes found</div>
      ) : (
        <div className="flex flex-col items-center px-12 py-10">
          <div className="relative w-full max-w-4xl rounded-3xl overflow-hidden border border-cream/[0.06]">
            <div className="relative aspect-video">
              <Image
                src={current.thumbnail}
                alt={current.name}
                fill
                className="object-cover"
                sizes="900px"
                priority
              />
            </div>
            {current.youtube && (
              <div className="absolute top-5 left-5 bg-black/50 backdrop-blur-sm rounded-lg px-3.5 py-2 flex items-center gap-2 text-xs text-cream">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="#c4472a"><polygon points="5 3 19 12 5 21 5 3" /></svg>
                Video available
              </div>
            )}
            <button className="absolute top-5 right-5 bg-black/50 backdrop-blur-sm rounded-full w-11 h-11 flex items-center justify-center hover:bg-accent transition-all">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-cream"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
            </button>
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/85 to-transparent px-9 pb-8 pt-12">
              <div className="flex gap-2 mb-3">
                <span className="bg-accent/80 text-white text-[0.7rem] font-semibold px-3 py-1 rounded-full">{current.area}</span>
                <span className="bg-accent/80 text-white text-[0.7rem] font-semibold px-3 py-1 rounded-full">{current.category}</span>
                <DifficultyBadge difficulty={current.difficulty} />
              </div>
              <h2 className="font-serif text-3xl font-bold tracking-tight mb-2">{current.name}</h2>
              <p className="text-sm text-cream/55 max-w-md leading-relaxed">
                {current.ingredients.length} ingredients · {current.instructions.split("\r\n").filter(Boolean).length} steps
              </p>
            </div>
          </div>

          {/* Navigation */}
          <div className="flex items-center gap-6 mt-6">
            <button onClick={prev} disabled={index === 0} className="w-12 h-12 rounded-full border border-cream/15 flex items-center justify-center text-cream hover:border-accent hover:bg-accent/10 transition-all disabled:opacity-30">←</button>
            <span className="text-sm text-cream/35"><strong className="text-cream">{index + 1}</strong> / {filtered.length}</span>
            <button onClick={next} disabled={index === filtered.length - 1} className="w-12 h-12 rounded-full border border-cream/15 flex items-center justify-center text-cream hover:border-accent hover:bg-accent/10 transition-all disabled:opacity-30">→</button>
            <Link href={`/recipe/${current.id}`} className="bg-accent text-cream px-6 py-3 rounded-xl text-sm font-semibold hover:bg-accent-hover transition-colors ml-4">
              View Full Recipe →
            </Link>
          </div>

          {/* Thumbnail strip */}
          <div className="flex gap-3 mt-7 max-w-4xl w-full overflow-x-auto pb-2">
            {filtered.map((r, i) => (
              <button
                key={r.id}
                onClick={() => setIndex(i)}
                className={`relative w-28 h-20 rounded-xl overflow-hidden shrink-0 border-2 transition-all ${
                  i === index ? "border-accent opacity-100" : "border-transparent opacity-50 hover:opacity-80"
                }`}
              >
                <Image src={r.thumbnail} alt={r.name} fill className="object-cover" sizes="112px" />
              </button>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
