import { getRandomRecipes, getAreas } from "@/lib/mealdb";
import RecipeCard from "@/components/RecipeCard";
import SearchBar from "@/components/SearchBar";
import CuisineCard from "@/components/CuisineCard";
import Link from "next/link";

export const dynamic = "force-dynamic";

const CATEGORY_PILLS = ["Beef", "Chicken", "Seafood", "Pasta", "Dessert", "Vegetarian", "Breakfast", "Side", "Lamb"];

export default async function Home() {
  const [recipes, areas] = await Promise.all([
    getRandomRecipes(8),
    getAreas(),
  ]);

  return (
    <main className="min-h-screen">
      {/* Hero */}
      <div className="px-12 pt-20 pb-6">
        <p className="text-xs uppercase tracking-[3px] text-accent font-semibold mb-4">
          Discover · Prep · Cook
        </p>
        <h1 className="font-serif text-6xl font-bold tracking-tight leading-tight">
          Everything in <em className="text-accent">its place.</em>
        </h1>
        <p className="text-lg text-muted mt-5 max-w-lg leading-relaxed">
          Find recipes worth making, see exactly what you need, and cook with
          clarity — one step at a time.
        </p>
      </div>

      {/* Search */}
      <div className="px-12 mt-9 mb-16">
        <SearchBar />
      </div>

      {/* Browse by Category */}
      <div className="px-12 mb-6">
        <h2 className="font-serif text-2xl font-semibold">Browse by Category</h2>
      </div>
      <div className="px-12 flex gap-2.5 flex-wrap mb-14">
        {CATEGORY_PILLS.map((cat) => (
          <Link
            key={cat}
            href={`/category/${encodeURIComponent(cat)}`}
            className="px-5 py-2.5 rounded-full text-sm bg-cream/[0.04] border border-cream/[0.1] text-cream/55 hover:border-accent/40 hover:text-cream transition-all"
          >
            {cat}
          </Link>
        ))}
      </div>

      {/* Popular Recipes */}
      <div className="px-12 mb-6 flex items-baseline gap-4">
        <h2 className="font-serif text-2xl font-semibold">Popular Recipes</h2>
        <Link href="/explore" className="text-accent text-sm">
          View all →
        </Link>
      </div>
      <div className="px-12 grid grid-cols-4 gap-6 mb-16">
        {recipes.map((r) => (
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

      {/* Explore Cuisines */}
      <div className="mx-12 h-px bg-cream/[0.06] mb-14" />
      <div className="px-12 mb-6">
        <h2 className="font-serif text-2xl font-semibold">Explore Cuisines</h2>
      </div>
      <div className="px-12 grid grid-cols-6 gap-4 mb-20">
        {areas.slice(0, 12).map((area) => (
          <CuisineCard key={area} area={area} />
        ))}
      </div>
    </main>
  );
}
