import { configureStore } from "@reduxjs/toolkit";
import { cartReducer } from "./cartSlice";
import { loadCartItemsFromStorage, saveCartItemsToStorage } from "./cartStorage";
import { productFiltersReducer } from "./productFiltersSlice";

/** The one Redux store: what the user chose. Data from the server is not here. */
export const store = configureStore({
  reducer: {
    cart: cartReducer,
    productFilters: productFiltersReducer,
  },
  preloadedState: {
    cart: { items: loadCartItemsFromStorage() },
  },
});

// Runs after every action. Save only when the cart itself has changed.
let lastSavedItems = store.getState().cart.items;
store.subscribe(() => {
  const { items } = store.getState().cart;
  if (items === lastSavedItems) return;
  lastSavedItems = items;
  saveCartItemsToStorage(items);
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
