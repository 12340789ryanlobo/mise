export interface MealDBRecipe {
  idMeal: string;
  strMeal: string;
  strCategory: string;
  strArea: string;
  strInstructions: string;
  strMealThumb: string;
  strYoutube: string | null;
  strSource: string | null;
  [key: string]: string | null;
}

export interface MealDBFilterResult {
  idMeal: string;
  strMeal: string;
  strMealThumb: string;
}

export interface Recipe {
  id: string;
  name: string;
  category: string;
  area: string;
  thumbnail: string;
  youtube: string | null;
  instructions: string;
  ingredients: Ingredient[];
  difficulty: "easy" | "medium" | "advanced";
}

export interface Ingredient {
  name: string;
  measure: string;
}

export interface RecipePreview {
  id: string;
  name: string;
  thumbnail: string;
  category?: string;
  area?: string;
  difficulty?: "easy" | "medium" | "advanced";
}

export interface Category {
  idCategory: string;
  strCategory: string;
  strCategoryThumb: string;
  strCategoryDescription: string;
}

export interface SavedRecipe {
  id: string;
  user_id: string;
  recipe_id: string;
  recipe_name: string;
  recipe_thumbnail: string;
  category: string;
  area: string;
  difficulty: string;
  saved_at: string;
}
