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
  const promises = Array.from({ length: count }, () =>
    fetch(`${BASE}/random.php`).then((r) => r.json())
  );
  const results = await Promise.all(promises);
  return results
    .filter((d) => d.meals && d.meals.length > 0)
    .map((d) => toRecipe(d.meals[0]));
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

export async function getAreas(): Promise<string[]> {
  const res = await fetch(`${BASE}/list.php?a=list`);
  const data = await res.json();
  return (data.meals || []).map((m: { strArea: string }) => m.strArea);
}
