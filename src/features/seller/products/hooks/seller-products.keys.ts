export const sellerProductKeys = {
  shipping: (userId: string) => [...sellerProductKeys.all(userId), 'shipping'] as const,
  lookups: (userId: string, type: string, categoryId: string, query: string) => [...sellerProductKeys.all(userId), 'lookup', type, categoryId, query] as const,
  all: (userId: string) => ["seller", "products", userId] as const,
  list: (userId: string, params: Record<string, unknown>) => [...sellerProductKeys.all(userId), "list", params] as const,
  infiniteList: (userId: string, params: Record<string, unknown>) => [...sellerProductKeys.all(userId), 'list', 'infinite', params] as const,
  detail: (userId: string, id: string) => [...sellerProductKeys.all(userId), id] as const,
  config: (userId: string) => [...sellerProductKeys.all(userId), "config"] as const,
  categories: (userId: string) => [...sellerProductKeys.all(userId), "categories"] as const,
  schema: (userId: string, categoryId: string) => [...sellerProductKeys.all(userId), "schema", categoryId] as const,
  mutation: (action: string) => ["seller", "product", action] as const,
};
