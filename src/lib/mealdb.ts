import type { MealDBRecipe, MealDBFilterResult, Recipe, RecipePreview, Ingredient, Category } from "./types";
import { getDifficulty } from "./difficulty";

const BASE = "https://www.themealdb.com/api/json/v1/1";

function parseIngredients(meal: MealDBRecipe): Ingredient[] {
  const ingredients: Ingredient[] = [];
  for (let i = 1; i <= 20; i++) {
    const name = meal[`strIngredient${i}`];
    const measure = meal[`strMeasure${i}`];
    if (name && name.trim()) {
      ingredients.push({ name: name.trim(), measure: measure?.trim() || "" });
    }
  }
  return ingredients;
}

function toRecipe(meal: MealDBRecipe): Recipe {
  const ingredients = parseIngredients(meal);
  return {
    id: meal.idMeal,
    name: meal.strMeal,
    category: meal.strCategory,
    area: meal.strArea,
    thumbnail: meal.strMealThumb,
    youtube: meal.strYoutube || null,
    instructions: meal.strInstructions,
    ingredients,
    difficulty: getDifficulty(ingredients, meal.strInstructions),
  };
}

export async function searchRecipes(query: string): Promise<Recipe[]> {
  const res = await fetch(`${BASE}/search.php?s=${encodeURIComponent(query)}`);
  const data = await res.json();
  return (data.meals || []).map(toRecipe);
}

export async function getRecipeById(id: string): Promise<Recipe | null> {
  const res = await fetch(`${BASE}/lookup.php?i=${id}`);
  const data = await res.json();
  if (!data.meals || data.meals.length === 0) return null;
  return toRecipe(data.meals[0]);
}

export async function getRandomRecipes(count: number = 10): Promise<Recipe[]> {
  const seen = new Set<string>();
  const recipes: Recipe[] = [];

  // Each fetch gets a unique URL to prevent Next.js request deduplication
  const promises = Array.from({ length: count * 2 }, (_, i) =>
    fetch(`${BASE}/random.php?_=${Date.now()}_${i}`, { cache: "no-store" })
      .then((r) => r.json())
  );
  const results = await Promise.all(promises);

  for (const d of results) {
    if (!d.meals || d.meals.length === 0) continue;
    const recipe = toRecipe(d.meals[0]);
    if (!seen.has(recipe.id)) {
      seen.add(recipe.id);
      recipes.push(recipe);
    }
    if (recipes.length >= count) break;
  }

  return recipes;
}

export async function filterByCategory(category: string): Promise<MealDBFilterResult[]> {
  const res = await fetch(`${BASE}/filter.php?c=${encodeURIComponent(category)}`);
  const data = await res.json();
  return data.meals || [];
}

export async function filterByArea(area: string): Promise<MealDBFilterResult[]> {
  const res = await fetch(`${BASE}/filter.php?a=${encodeURIComponent(area)}`);
  const data = await res.json();
  return data.meals || [];
}

export async function getCategories(): Promise<Category[]> {
  const res = await fetch(`${BASE}/categories.php`);
  const data = await res.json();
  return data.categories || [];
}

export async function searchByLetter(letter: string): Promise<Recipe[]> {
  const res = await fetch(`${BASE}/search.php?f=${letter}`);
  const data = await res.json();
  return (data.meals || []).map(toRecipe);
}

export async function getAreas(): Promise<string[]> {
  const res = await fetch(`${BASE}/list.php?a=list`);
  const data = await res.json();
  return (data.meals || []).map((m: { strArea: string }) => m.strArea);
}

export async function getPopularRecipes(count: number = 24): Promise<Recipe[]> {
  const cats = ["Chicken", "Beef", "Seafood", "Pasta", "Dessert", "Vegetarian", "Side", "Breakfast"];
  const perCat = Math.ceil(count / cats.length);

  const catResults = await Promise.all(
    cats.map((cat) => filterByCategory(cat).then((meals) =>
      meals.slice(0, perCat).map((m) => m.idMeal)
    ))
  );

  // Flatten, shuffle, take what we need
  const allIds = catResults.flat().sort(() => Math.random() - 0.5);
  const uniqueIds = [...new Set(allIds)].slice(0, count);

  const recipes = await Promise.all(
    uniqueIds.map((id) => getRecipeById(id).catch(() => null))
  );

  return recipes.filter((r): r is Recipe => r !== null);
}
