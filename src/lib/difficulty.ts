import type { Ingredient } from "./types";

export function getDifficulty(
  ingredients: Ingredient[],
  instructions: string
): "easy" | "medium" | "advanced" {
  const count = ingredients.length;
  const longInstructions = instructions.length > 1500;

  if (count >= 13 || longInstructions) return "advanced";
  if (count >= 8) return "medium";
  return "easy";
}
