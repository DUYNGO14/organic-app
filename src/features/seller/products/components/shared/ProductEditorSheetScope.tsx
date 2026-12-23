import type { ReactNode } from 'react';
import { FormProvider, type UseFormReturn } from 'react-hook-form';
import type { ProductDraft } from '../../schemas/product-draft.schema';
import { ProductEditorContext, type ProductEditorContextValue } from '../../contexts/product-editor-context';

// The sheet's portal host is above the product form in the React tree.
// Restore the existing instances inside the portalled content, never a new form.
export function ProductEditorSheetScope({ form, editor, children }: {
  form: UseFormReturn<ProductDraft>; editor: ProductEditorContextValue; children: ReactNode;
}) {
  return <FormProvider {...form}><ProductEditorContext.Provider value={editor}>
    {children}
  </ProductEditorContext.Provider></FormProvider>;
}
