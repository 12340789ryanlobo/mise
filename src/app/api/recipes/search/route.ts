import { NextRequest, NextResponse } from "next/server";
import { searchRecipes } from "@/lib/mealdb";

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get("q") || "";
  if (!q) return NextResponse.json({ recipes: [] });
  const recipes = await searchRecipes(q);
  return NextResponse.json({ recipes });
}
