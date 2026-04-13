import { searchRecipes } from "@/lib/mealdb";
import RecipeCard from "@/components/RecipeCard";
import SearchBar from "@/components/SearchBar";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const recipes = q ? await searchRecipes(q) : [];

  return (
    <main className="min-h-screen">
      <div className="px-12 pt-10 pb-6">
        <SearchBar />
      </div>
      <div className="px-12 mb-6">
        <h2 className="font-serif text-2xl font-semibold">
          {q ? `Results for "${q}"` : "Search for a recipe"}
        </h2>
        {q && <p className="text-sm text-muted mt-1">{recipes.length} recipes found</p>}
      </div>
      <div className="px-12 grid grid-cols-4 gap-6 pb-20">
        {recipes.map((r) => (
          <RecipeCard
            key={r.id}
            recipe={{ id: r.id, name: r.name, thumbnail: r.thumbnail, area: r.area, difficulty: r.difficulty }}
          />
        ))}
      </div>
    </main>
  );
}
