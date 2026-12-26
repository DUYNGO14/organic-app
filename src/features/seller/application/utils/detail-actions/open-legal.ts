import type { useSellerDetailState } from "@/features/seller/application/hooks/use-seller-detail-state";
import { router } from "expo-router";
export function createOpenLegal(context: Pick<ReturnType<typeof useSellerDetailState>, "setShowSubmit">) {
  const { setShowSubmit } = context;
  return function openLegal(path: "/legal/terms" | "/legal/privacy") {
    setShowSubmit(false);
    setTimeout(() => router.push(path), 250);
  };
}
