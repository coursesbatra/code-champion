import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "./store";

// The same hooks as in react-redux, but they know the types of our store.
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
