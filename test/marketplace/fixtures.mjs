function product(id, shopId, price, stock = 20) {
  return { id, name: id, shopId, price, subtitle: '500 g', image: 1, origin: 'VN', badge: 'Demo',
    skus: [{ id: `${id}-small`, label: '500 g', price, stock, note: '' },
      { id: `${id}-large`, label: '1 kg', price: price * 2, stock, note: '' }] };
}
export const marketplaceProducts = [product('kale', 'dalat', 35000), product('eggs', 'thien-thao', 45000), product('rice', 'bep-viet', 95000), product('sold-out', 'dalat', 25000, 0)];
