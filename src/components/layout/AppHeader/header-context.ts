import { createContext, useContext } from "react";

/** Descendant screen headers render only their local toolbar when the shell owns the app header. */
export const AppHeaderScope = createContext(false);
export const useHasAppHeader = () => useContext(AppHeaderScope);
