import { useState, type FormEvent } from "react";
import { Button } from "../Button/Button";
import styles from "./MealSearchForm.module.css";

interface MealSearchFormProps {
  onSearch: (searchText: string) => void;
}

/** Searches on submit, so typing doesn't send a request for every letter. */
export function MealSearchForm({ onSearch }: MealSearchFormProps) {
  const [inputText, setInputText] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); // stop the browser from reloading the page
    onSearch(inputText.trim().toLowerCase());
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <input
        className={styles.input}
        type="search"
        value={inputText}
        onChange={(event) => setInputText(event.target.value)}
        placeholder="Search a meal, e.g. chicken"
        aria-label="Meal name"
      />
      <Button type="submit">Search</Button>
    </form>
  );
}
