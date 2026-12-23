import { z } from 'zod';

export function parseProductResponse<T extends z.ZodType>(schema: T, data: unknown): z.output<T> {
  const parsed = schema.safeParse(data);
  if (parsed.success) return parsed.data;
  const fields = [...new Set(parsed.error.issues.map(issue => issue.path.join('.') || 'response'))].slice(0, 5);
  // Report schema paths only, without logging product data, tokens or URLs.
  throw new Error(`Phản hồi sản phẩm không hợp lệ tại: ${fields.join(', ')}.`);
}
