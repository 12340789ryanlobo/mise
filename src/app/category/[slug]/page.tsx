import { filterByCategory, getRecipeById } from "@/lib/mealdb";
import RecipeCard from "@/components/RecipeCard";
import type { RecipePreview } from "@/lib/types";

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const category = decodeURIComponent(slug);
  const meals = await filterByCategory(category);

  const detailed = await Promise.all(
    meals.slice(0, 24).map((m) => getRecipeById(m.idMeal))
  );

  const recipes: RecipePreview[] = detailed
    .filter((r): r is NonNullable<typeof r> => r !== null)
    .map((r) => ({
      id: r.id,
      name: r.name,
      thumbnail: r.thumbnail,
      area: r.area,
      difficulty: r.difficulty,
    }));

  return (
    <main className="min-h-screen">
      <div className="px-12 pt-10 mb-6">
        <p className="text-xs uppercase tracking-[2px] text-accent font-semibold mb-2">Category</p>
        <h1 className="font-serif text-4xl font-bold">{category}</h1>
        <p className="text-sm text-muted mt-2">{meals.length} recipes</p>
      </div>
      <div className="px-12 grid grid-cols-4 gap-6 pb-20">
        {recipes.map((r) => (
          <RecipeCard key={r.id} recipe={r} />
        ))}
      </div>
    </main>
  );
}
