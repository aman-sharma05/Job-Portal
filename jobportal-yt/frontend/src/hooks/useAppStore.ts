import { useDispatch as reduxUseDispatch, useSelector as reduxUseSelector } from "react-redux";
import type { AppDispatch, RootState } from "@/redux/store";

export const useAppDispatch = reduxUseDispatch.withTypes<AppDispatch>();
export const useAppSelector = reduxUseSelector.withTypes<RootState>();
export { useAppDispatch as useDispatch, useAppSelector as useSelector };
