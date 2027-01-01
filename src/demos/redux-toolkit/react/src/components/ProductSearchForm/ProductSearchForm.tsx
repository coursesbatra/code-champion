import { useState, type FormEvent } from "react";
import { useAppDispatch, useAppSelector } from "../../store/hooks";
import { searchTextChanged, selectProductFilters } from "../../store/productFiltersSlice";
import { Button } from "../Button/Button";
import styles from "./ProductSearchForm.module.css";

/** The text being typed is local state. Only the submitted search goes to Redux. */
export function ProductSearchForm() {
  const dispatch = useAppDispatch();
  const { searchText } = useAppSelector(selectProductFilters);
  const [inputText, setInputText] = useState(searchText);

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); // stop the browser from reloading the page
    dispatch(searchTextChanged(inputText.trim().toLowerCase()));
  }

  return (
    <form className={styles.form} onSubmit={submitSearch}>
      <input
        className={styles.input}
        type="search"
        value={inputText}
        onChange={(event) => setInputText(event.target.value)}
        placeholder="Search a product, e.g. phone"
        aria-label="Search products"
      />
      <Button type="submit">Search</Button>
    </form>
  );
}
