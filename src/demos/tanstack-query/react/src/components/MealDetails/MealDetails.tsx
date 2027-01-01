import { useQuery } from "@tanstack/react-query";
import { mealRecipeQueryOptions } from "../../queries/mealQueries";
import type { MealRecipe } from "../../types/meal";
import { Button } from "../Button/Button";
import { ErrorMessage } from "../ErrorMessage/ErrorMessage";
import styles from "./MealDetails.module.css";

const MAX_INGREDIENTS = 20;

/** Turns strIngredient1…20 and strMeasure1…20 into lines like "1 cup Toor dal", without the empty ones. */
function getIngredientLines(recipe: MealRecipe): string[] {
  const lines: string[] = [];
  for (let number = 1; number <= MAX_INGREDIENTS; number++) {
    const ingredient = recipe[`strIngredient${number}`]?.trim();
    const measure = recipe[`strMeasure${number}`]?.trim() ?? "";
    if (ingredient) lines.push(`${measure} ${ingredient}`.trim());
  }
  return lines;
}

interface MealDetailsProps {
  mealId: number;
  onBack: () => void;
}

/** One full recipe. Open the same recipe again within a minute and it comes from the cache. */
export function MealDetails({ mealId, onBack }: MealDetailsProps) {
  const { data: recipe, isPending, isError, error, refetch } = useQuery(mealRecipeQueryOptions(mealId));

  return (
    <article>
      <Button variant="secondary" onClick={onBack}>
        ← Back to recipes
      </Button>

      {isPending && <p role="status">Loading recipe…</p>}
      {isError && <ErrorMessage message={error.message} onRetry={() => refetch()} />}

      {recipe && (
        <>
          <h2>{recipe.strMeal}</h2>
          <p className={styles.info}>
            {recipe.strCategory} · {recipe.strArea}
          </p>
          <img className={styles.photo} src={recipe.strMealThumb} alt={recipe.strMeal} />

          <h3>Ingredients</h3>
          <ul>
            {getIngredientLines(recipe).map((line, index) => (
              <li key={index}>{line}</li>
            ))}
          </ul>

          <h3>Instructions</h3>
          <p className={styles.instructions}>{recipe.strInstructions}</p>

          {recipe.strYoutube && (
            <a href={recipe.strYoutube} target="_blank" rel="noreferrer">
              Watch the video on YouTube
            </a>
          )}
        </>
      )}
    </article>
  );
}
