import { useSellerStatus } from "@/features/seller/shared/hooks/use-seller-status";

export function SellerStatusBootstrap() {
  useSellerStatus();
  return null;
}
