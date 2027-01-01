import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

/** Only the id and the quantity. Title and price belong to the server, so TanStack Query has them. */
export interface CartItem {
  productId: number;
  quantity: number;
}

interface CartState {
  items: CartItem[];
}

const initialState: CartState = { items: [] };

const cartSlice = createSlice({
  name: "cart",
  initialState,
  // Redux Toolkit uses Immer: this code looks like it changes the state, but Immer makes a safe new copy.
  reducers: {
    /** Adds one piece of a product, but never more than there are in stock. */
    productAddedToCart(state, action: PayloadAction<{ productId: number; stock: number }>) {
      const { productId, stock } = action.payload;
      const item = state.items.find((cartItem) => cartItem.productId === productId);
      if (!item) {
        if (stock > 0) state.items.push({ productId, quantity: 1 });
      } else if (item.quantity < stock) {
        item.quantity += 1;
      }
    },

    /** Takes one piece away. The last piece removes the product from the cart. */
    productQuantityDecreased(state, action: PayloadAction<number>) {
      const item = state.items.find((cartItem) => cartItem.productId === action.payload);
      if (!item) return;
      item.quantity -= 1;
      if (item.quantity === 0) {
        state.items = state.items.filter((cartItem) => cartItem.productId !== action.payload);
      }
    },

    /** Removes a product completely, whatever its quantity is. */
    productRemovedFromCart(state, action: PayloadAction<number>) {
      state.items = state.items.filter((cartItem) => cartItem.productId !== action.payload);
    },

    /** Empties the cart. */
    cartCleared(state) {
      state.items = [];
    },
  },
  selectors: {
    selectCartItems: (state) => state.items,
    /** How many pieces are in the cart, for the number in the header. */
    selectCartPieceCount: (state) => state.items.reduce((count, item) => count + item.quantity, 0),
    /** How many pieces of one product are in the cart (0 if none). */
    selectQuantityInCart: (state, productId: number) =>
      state.items.find((item) => item.productId === productId)?.quantity ?? 0,
  },
});

export const { productAddedToCart, productQuantityDecreased, productRemovedFromCart, cartCleared } = cartSlice.actions;
export const { selectCartItems, selectCartPieceCount, selectQuantityInCart } = cartSlice.selectors;
export const cartReducer = cartSlice.reducer;
