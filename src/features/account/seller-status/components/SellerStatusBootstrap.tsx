import { useSellerStatus } from "../hooks/use-seller-status";

export function SellerStatusBootstrap() {
  useSellerStatus();
  return null;
}
