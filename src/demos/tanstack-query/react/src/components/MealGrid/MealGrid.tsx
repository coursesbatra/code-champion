import type { MealSummary } from "../../types/meal";
import styles from "./MealGrid.module.css";

interface MealGridProps {
  meals: MealSummary[];
  onSelectMeal: (mealId: number) => void;
}

/** The recipe cards. Each card is a button, so it also works with the keyboard. */
export function MealGrid({ meals, onSelectMeal }: MealGridProps) {
  if (meals.length === 0) {
    return <p className={styles.empty}>No meals found. Try another word.</p>;
  }

  return (
    <ul className={styles.grid}>
      {meals.map((meal) => (
        <li key={meal.id}>
          <button type="button" className={styles.card} onClick={() => onSelectMeal(meal.id)}>
            <img className={styles.photo} src={meal.strMealThumb} alt="" loading="lazy" />
            <span className={styles.name}>{meal.strMeal}</span>
            <span className={styles.info}>
              {meal.strCategory} · {meal.strArea}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
