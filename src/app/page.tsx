import { auth } from "@clerk/nextjs/server";
import { getRandomRecipes, getPopularRecipes, getAreas, getCategories, filterByArea, filterByCategory, getRecipeById } from "@/lib/mealdb";
import { createServiceClient } from "@/lib/supabase";
import RecipeCard from "@/components/RecipeCard";
import DifficultyFilter from "@/components/DifficultyFilter";
import SearchBar from "@/components/SearchBar";
import CuisineCard from "@/components/CuisineCard";
import Link from "next/link";
import type { Recipe } from "@/lib/types";

export const dynamic = "force-dynamic";


async function getRecommendedRecipes(
  preferredCuisines: string[],
  preferredCategories: string[],
  savedAreas: string[],
  savedCategories: string[],
  count: number
): Promise<Recipe[]> {
  const seen = new Set<string>();
  const recipes: Recipe[] = [];

  // Merge preferences with saved recipe signals, dedup
  const cuisinePool = [...new Set([...preferredCuisines, ...savedAreas])];
  const categoryPool = [...new Set([...preferredCategories, ...savedCategories])];

  // Fetch up to 3 from each preferred cuisine
  const cuisinePromises = cuisinePool.slice(0, 4).map((area) =>
    filterByArea(area).then((results) =>
      results.slice(0, 4).map((r) => r.idMeal)
    )
  );

  // Fetch up to 3 from each preferred category
  const categoryPromises = categoryPool.slice(0, 3).map((cat) =>
    filterByCategory(cat).then((results) =>
      results.slice(0, 3).map((r) => r.idMeal)
    )
  );

  const [cuisineIds, categoryIds] = await Promise.all([
    Promise.all(cuisinePromises),
    Promise.all(categoryPromises),
  ]);

  const allIds = [...cuisineIds.flat(), ...categoryIds.flat()];

  // Shuffle to mix cuisines/categories
  allIds.sort(() => Math.random() - 0.5);

  // Fetch full recipes in parallel, limit to needed count
  const uniqueIds = [...new Set(allIds)].slice(0, count * 2);
  const detailResults = await Promise.all(
    uniqueIds.map((id) => getRecipeById(id).catch(() => null))
  );

  for (const recipe of detailResults) {
    if (!recipe) continue;
    if (seen.has(recipe.id)) continue;
    seen.add(recipe.id);
    recipes.push(recipe);
    if (recipes.length >= count) break;
  }

  return recipes;
}

export default async function Home() {
  const { userId } = await auth();

  // Base data always needed
  const [areas, categories] = await Promise.all([getAreas(), getCategories()]);

  let userPrefs: { cuisines: string[]; categories: string[] } | null = null;
  let savedAreas: string[] = [];
  let savedCategories: string[] = [];

  if (userId) {
    const sb = createServiceClient();
    const [prefsResult, savedResult] = await Promise.all([
      sb.from("user_preferences").select("cuisines, categories").eq("user_id", userId).maybeSingle(),
      sb.from("saved_recipes").select("area, category").eq("user_id", userId),
    ]);

    if (prefsResult.data) userPrefs = prefsResult.data;

    if (savedResult.data && savedResult.data.length > 0) {
      const areaCounts: Record<string, number> = {};
      const catCounts: Record<string, number> = {};
      for (const r of savedResult.data) {
        if (r.area) areaCounts[r.area] = (areaCounts[r.area] || 0) + 1;
        if (r.category) catCounts[r.category] = (catCounts[r.category] || 0) + 1;
      }
      // Top 3 most-saved areas and categories
      savedAreas = Object.entries(areaCounts).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k]) => k);
      savedCategories = Object.entries(catCounts).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k]) => k);
    }
  }

  const hasPreferences =
    (userPrefs?.cuisines?.length ?? 0) > 0 ||
    (userPrefs?.categories?.length ?? 0) > 0 ||
    savedAreas.length > 0;

  // Fetch personalized + popular in parallel
  const [recommendedRecipes, popularRecipes] = await Promise.all([
    hasPreferences
      ? getRecommendedRecipes(
          userPrefs?.cuisines ?? [],
          userPrefs?.categories ?? [],
          savedAreas,
          savedCategories,
          20
        )
      : Promise.resolve([]),
    getPopularRecipes(24),
  ]);

  // Deduplicate popular recipes against recommended
  const recIds = new Set(recommendedRecipes.map((r) => r.id));
  const filteredPopular = popularRecipes.filter((r) => !recIds.has(r.id));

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
      <div className="px-12 mb-5">
        <h2 className="font-serif text-2xl font-semibold">Browse by Category</h2>
      </div>
      <div className="px-12 flex gap-4 overflow-x-auto pb-4 mb-12" style={{ WebkitOverflowScrolling: "touch" }}>
        {categories.map((cat) => (
          <Link
            key={cat.idCategory}
            href={`/category/${encodeURIComponent(cat.strCategory)}`}
            className="group flex-shrink-0"
          >
            <div className="w-[120px] h-[120px] rounded-2xl overflow-hidden bg-cream/[0.06] border border-cream/[0.06] mb-2.5 transition-all group-hover:border-accent/30 group-hover:-translate-y-1 flex items-center justify-center p-4">
              <img
                src={cat.strCategoryThumb}
                alt={cat.strCategory}
                className="w-full h-full object-contain opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all"
              />
            </div>
            <span className="text-xs text-cream/50 font-medium group-hover:text-cream transition-colors text-center block">
              {cat.strCategory}
            </span>
          </Link>
        ))}
      </div>

      {/* Recommended for You — only shown when signed in with preferences */}
      {hasPreferences && recommendedRecipes.length > 0 && (
        <>
          <div className="px-12 mb-6 flex items-baseline gap-4">
            <h2 className="font-serif text-2xl font-semibold">Recommended for You</h2>
            <Link href="/preferences" className="text-accent text-sm">
              Edit preferences →
            </Link>
          </div>
          <DifficultyFilter
            initialCount={4}
            recipes={recommendedRecipes.map((r) => ({
              id: r.id,
              name: r.name,
              thumbnail: r.thumbnail,
              area: r.area,
              difficulty: r.difficulty,
            }))}
          />
          <div className="mx-12 h-px bg-cream/[0.06] mb-14" />
        </>
      )}

      {/* Popular Recipes */}
      <div className="px-12 mb-6 flex items-baseline gap-4">
        <h2 className="font-serif text-2xl font-semibold">Popular Recipes</h2>
        <Link href="/explore" className="text-accent text-sm">
          View all →
        </Link>
      </div>
      <DifficultyFilter
        recipes={filteredPopular.map((r) => ({
          id: r.id,
          name: r.name,
          thumbnail: r.thumbnail,
          area: r.area,
          difficulty: r.difficulty,
        }))}
      />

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
