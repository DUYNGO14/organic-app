import { useMemo, useState } from "react";
import { useBuyerOrders } from "@/features/orders/hooks/use-buyer-orders";
import { filterPurchaseOrders, purchaseFilters, type PurchaseFilter } from "@/features/orders/utils/purchase-orders";

export function usePurchaseOrders(initialFilter: PurchaseFilter = "all") {
  const orders = useBuyerOrders();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<PurchaseFilter>(initialFilter);
  const visible = useMemo(() => filterPurchaseOrders(orders, filter, query), [orders, filter, query]);
  const counts = useMemo(() => Object.fromEntries(purchaseFilters.map(({ id }) => [id, filterPurchaseOrders(orders, id, "").length])), [orders]);
  return { orders, visible, query, setQuery, filter, setFilter, counts };
}
