import { isAvailable, type CartLine } from "@/features/cart/public";
import { marketplaceShops } from "@/fixtures/shops/marketplace-shops.data";

export function quoteCart(lines: readonly CartLine[], vouchers: Record<string, boolean> = {}, platform = false) {
  const groups = marketplaceShops.map((shop) => {
    const items = lines.filter((line) => line.product.shopId === shop.id);
    const subtotal = items.reduce((sum, line) => sum + line.pack.price * line.quantity, 0);
    const discount = vouchers[shop.id] ? Math.min(15000, Math.floor(subtotal * .1)) : 0;
    return { shop, lines: items, subtotal, discount, shipping: shop.shipping, platformDiscount: 0, total: 0 };
  }).filter((group) => group.lines.length > 0);
  const subtotal = groups.reduce((sum, group) => sum + group.subtotal, 0);
  const shopDiscount = groups.reduce((sum, group) => sum + group.discount, 0);
  const shipping = groups.reduce((sum, group) => sum + group.shipping, 0);
  const net = subtotal - shopDiscount;
  const platformDiscount = platform ? Math.min(20000, Math.floor(net * .1)) : 0;
  let allocated = 0;
  groups.forEach((group, index) => {
    group.platformDiscount = index === groups.length - 1 ? platformDiscount - allocated
      : net ? Math.floor(platformDiscount * (group.subtotal - group.discount) / net) : 0;
    allocated += group.platformDiscount;
    group.total = group.subtotal - group.discount - group.platformDiscount + group.shipping;
  });
  return {
    groups, subtotal, shopDiscount, shipping, platformDiscount,
    total: net - platformDiscount + shipping,
    valid: lines.length > 0 && groups.reduce((sum, group) => sum + group.lines.length, 0) === lines.length && lines.every(isAvailable)
  };
}
