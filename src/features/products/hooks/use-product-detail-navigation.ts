import { useCallback, useRef, useState, type ComponentRef } from "react";
import { ScrollView, type LayoutChangeEvent, type NativeScrollEvent, type NativeSyntheticEvent } from "react-native";

export const productDetailSections = [
  { id: "overview", label: "Tổng quan" },
  { id: "seller", label: "Gian hàng" },
  { id: "reviews", label: "Đánh giá" },
  { id: "details", label: "Chi tiết" },
] as const;
export type ProductDetailSection = typeof productDetailSections[number]["id"];
type ScrollHandle = ComponentRef<typeof ScrollView>;

export function useProductDetailNavigation() {
  const scrollRef = useRef<ScrollHandle>(null);
  const positions = useRef<Record<ProductDetailSection, number>>({ overview: 0, seller: Infinity, reviews: Infinity, details: Infinity });
  const navigationUntil = useRef(0);
  const [activeSection, setActiveSection] = useState<ProductDetailSection>("overview");
  const attachScrollView = useCallback((node: ScrollHandle | null) => { scrollRef.current = node; }, []);

  function recordSection(section: ProductDetailSection, event: LayoutChangeEvent) {
    positions.current[section] = event.nativeEvent.layout.y;
  }
  function selectSection(section: ProductDetailSection) {
    const y = positions.current[section];
    if (!Number.isFinite(y)) return;
    navigationUntil.current = Date.now() + 800;
    setActiveSection(section);
    scrollRef.current?.scrollTo({ y: Math.max(0, y - 8), animated: true });
  }
  function onScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
    if (Date.now() < navigationUntil.current) return;
    const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
    const atEnd = contentOffset.y > 0 && contentOffset.y + layoutMeasurement.height >= contentSize.height - 2;
    const section = atEnd ? "details" : [...productDetailSections].reverse()
      .find(({ id }) => positions.current[id] <= contentOffset.y + 24)?.id ?? "overview";
    setActiveSection(section);
  }
  function onScrollBeginDrag() { navigationUntil.current = 0; }
  return { attachScrollView, activeSection, recordSection, selectSection, onScroll, onScrollBeginDrag };
}
export type ProductDetailNavigation = ReturnType<typeof useProductDetailNavigation>;
