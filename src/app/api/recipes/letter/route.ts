import { NextRequest, NextResponse } from "next/server";
import { searchByLetter } from "@/lib/mealdb";

export async function GET(request: NextRequest) {
  const letter = request.nextUrl.searchParams.get("l") || "a";
  const recipes = await searchByLetter(letter);
  return NextResponse.json({ recipes });
}
