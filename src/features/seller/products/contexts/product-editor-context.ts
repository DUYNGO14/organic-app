import { createContext, useContext } from 'react';
import type { ProductIssue } from '../schemas/product-draft.schema';
import type { RequestProductConfirmation } from '../hooks/use-product-confirmation';
import type { SellerProduct, SellerProductConfig, SellerProductFormSchema } from '../schemas/seller-product.schema';
import type { ProductUploads } from '../hooks/use-product-uploads';
export type ProductEditorContextValue = {
  config: SellerProductConfig; schema?: SellerProductFormSchema; product?: SellerProduct; disabled: boolean; resetVersion: number;
  issues: ProductIssue[]; images: { id: string; uri?: string }[];
  uploads?: ProductUploads; onError: (message: string) => void;
  registerPosition: (path: string, y: number) => void;
  requestConfirm: RequestProductConfirmation;
};
export const ProductEditorContext = createContext<ProductEditorContextValue | null>(null);
export function useProductEditor() {
  const context = useContext(ProductEditorContext);
  if (!context) throw new Error('Product editor context is required');
  return context;
}
