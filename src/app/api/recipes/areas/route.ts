import { NextResponse } from "next/server";
import { getAreas } from "@/lib/mealdb";

export async function GET() {
  const areas = await getAreas();
  return NextResponse.json({ areas });
}
