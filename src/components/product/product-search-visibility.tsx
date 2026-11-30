import { usePathname } from "expo-router";
import { createContext, useContext, useState, type PropsWithChildren } from "react";
import { Keyboard } from "react-native";

type ProductSearchVisibility = {
  visible: boolean;
  isCatalog: boolean;
  toggle: () => void;
  close: () => void;
};

const ProductSearchContext = createContext<ProductSearchVisibility | null>(null);

export function ProductSearchProvider({ children }: PropsWithChildren) {
  const pathname = usePathname();
  const [search, setSearch] = useState({ pathname, visible: false });
  const visible = search.pathname === pathname && search.visible;

  if (search.pathname !== pathname) setSearch({ pathname, visible: false });

  function close() {
    Keyboard.dismiss();
    setSearch({ pathname, visible: false });
  }

  function toggle() {
    if (visible) close();
    else setSearch({ pathname, visible: true });
  }

  return (
    <ProductSearchContext.Provider value={{ visible, isCatalog: pathname === "/categories", toggle, close }}>
      {children}
    </ProductSearchContext.Provider>
  );
}

export function useProductSearchVisibility() {
  return useContext(ProductSearchContext);
}
