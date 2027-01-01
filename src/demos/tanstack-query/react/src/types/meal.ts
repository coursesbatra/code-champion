/** One recipe card in the list. The field names come from FreeAPI. */
export interface MealSummary {
  id: number;
  strMeal: string; // the name of the meal
  strCategory: string; // e.g. "Chicken"
  strArea: string; // e.g. "Indian"
  strMealThumb: string; // photo URL
}

/**
 * The full recipe. The API sends ingredients as strIngredient1…20 and strMeasure1…20,
 * and unused ones are "" or null.
 */
export interface MealRecipe extends MealSummary {
  strInstructions: string;
  strYoutube: string | null;
  [field: `strIngredient${number}`]: string | null | undefined;
  [field: `strMeasure${number}`]: string | null | undefined;
}

/** One page of results. */
export interface MealPage {
  page: number;
  totalPages: number;
  totalItems: number;
  data: MealSummary[];
}
