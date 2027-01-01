import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface ProductFiltersState {
  page: number;
  searchText: string;
}

const initialState: ProductFiltersState = { page: 1, searchText: "" };

/** What the user wants to see. ProductList puts these values in the query key. */
const productFiltersSlice = createSlice({
  name: "productFilters",
  initialState,
  reducers: {
    /** A new search always starts at page 1. */
    searchTextChanged(state, action: PayloadAction<string>) {
      state.searchText = action.payload;
      state.page = 1;
    },
    pageChanged(state, action: PayloadAction<number>) {
      state.page = action.payload;
    },
  },
  selectors: {
    selectProductFilters: (state) => state,
  },
});

export const { searchTextChanged, pageChanged } = productFiltersSlice.actions;
export const { selectProductFilters } = productFiltersSlice.selectors;
export const productFiltersReducer = productFiltersSlice.reducer;
