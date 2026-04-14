import { NextRequest, NextResponse } from "next/server";
import { filterByArea, getRecipeById } from "@/lib/mealdb";

export async function GET(request: NextRequest) {
  const area = request.nextUrl.searchParams.get("a") || "";
  if (!area) return NextResponse.json({ recipes: [] });

  const meals = await filterByArea(area);

  // Get full details for up to 24 recipes
  const detailed = await Promise.all(
    meals.slice(0, 24).map((m) => getRecipeById(m.idMeal).catch(() => null))
  );

  const recipes = detailed.filter((r) => r !== null);
  return NextResponse.json({ recipes });
}
