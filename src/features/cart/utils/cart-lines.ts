import type { CartLine } from "@/features/cart/store/cart.types";
import type { Product, ProductSku } from "@/types/product";

export function lineId(product: Product, sku: { id: string }) {
  return JSON.stringify([product.shopId, product.id, sku.id]);
}

export function isAvailable(line: CartLine) {
  const sku = line.product.skus?.find((item) => item.id === line.pack.id);
  return Boolean(sku && Number.isSafeInteger(line.quantity) && line.quantity > 0 && line.quantity <= sku.stock);
}

export function addLine(lines: CartLine[], product: Product, sku: ProductSku, quantity: number): CartLine[] | null {
  const currentSku = product.skus?.find((item) => item.id === sku.id);
  if (!currentSku || !Number.isSafeInteger(quantity) || quantity < 1) return null;
  const id = lineId(product, currentSku);
  const existing = lines.find((line) => line.id === id);
  const nextQuantity = (existing?.quantity ?? 0) + quantity;
  if (nextQuantity > currentSku.stock) return null;
  return existing
    ? lines.map((line) => line.id === id ? { ...line, quantity: nextQuantity } : line)
    : [...lines, { id, product, pack: currentSku, quantity, selected: false }];
}

export function changeLineSku(lines: CartLine[], id: string, skuId: string): CartLine[] | null {
  const line = lines.find((item) => item.id === id);
  const sku = line?.product.skus?.find((item) => item.id === skuId);
  if (!line || !sku) return null;
  if (line.pack.id === skuId) return lines;
  const destination = lineId(line.product, sku);
  const existing = lines.find((item) => item.id === destination);
  const quantity = line.quantity + (existing?.quantity ?? 0);
  if (quantity > sku.stock || sku.stock === 0) return null;
  const next = lines.filter((item) => item.id !== id && item.id !== destination);
  return [...next, { ...line, id: destination, pack: sku, quantity, selected: line.selected || Boolean(existing?.selected) }];
}
