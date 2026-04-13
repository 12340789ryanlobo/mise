import { NextResponse } from "next/server";
import { getRandomRecipes } from "@/lib/mealdb";

export async function GET() {
  const recipes = await getRandomRecipes(10);
  return NextResponse.json({ recipes });
}
