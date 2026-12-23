export const logisticsKeys = {
  all: (userId: string) => ['seller', 'logistics', userId] as const,
  warehouses: (userId: string) => [...logisticsKeys.all(userId), 'warehouses'] as const,
  warehouse: (userId: string, id: string) => [...logisticsKeys.all(userId), 'warehouse', id] as const,
  details: (userId: string) => [...logisticsKeys.all(userId), 'warehouse'] as const,
  addresses: (userId: string) => [...logisticsKeys.all(userId), 'addresses'] as const,
  addressSearch: (userId: string, q: string) => [...logisticsKeys.all(userId), 'address-search', q] as const,
  searches: (userId: string) => [...logisticsKeys.all(userId), 'address-search'] as const,
  config: (userId: string) => [...logisticsKeys.all(userId), 'config'] as const,
  templates: (userId: string) => [...logisticsKeys.all(userId), 'templates'] as const,
};
