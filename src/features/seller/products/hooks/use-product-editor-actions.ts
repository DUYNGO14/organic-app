import { useRef, useState } from 'react';
import Toast from 'react-native-toast-message';
import type { UseFormReturn } from 'react-hook-form';
import type { ProductDraft, ProductIssue } from '@/features/seller/products/schemas/product-draft.schema';
import type { SellerProduct, SellerProductConfig, SellerProductFormSchema } from '@/features/seller/products/schemas/seller-product.schema';
import { draftPayload, draftFromProduct } from '@/features/seller/products/utils/product-draft';
import { validateProductDraft } from '@/features/seller/products/utils/validate-product-draft';
import { validateShippingOptions } from '@/features/seller/products/utils/product-logistics';
import { productError } from '@/features/seller/products/utils/product-error';
import { useProductLogistics } from '@/features/seller/products/hooks/use-product-logistics';
import { useProductSave } from '@/features/seller/products/hooks/use-product-save';
import { useProductExit, type ProductExitUploads } from '@/features/seller/products/hooks/use-product-exit';
import { useSellerProduct } from '@/features/seller/products/hooks/use-seller-products';
import type { RequestProductConfirmation } from '@/features/seller/products/hooks/use-product-confirmation';
import type { ProductSaveResult } from '@/features/seller/products/utils/product-save-session';

function saveFeedback(result: ProductSaveResult, existing: boolean) {
  if (result.status === 'saved-submit-failed') {
    const failure = productError(result.error);
    return { issues: failure.issues, code: failure.code, error: `Bản nháp đã được lưu. ${failure.message}`, done: false,
      toast: { type: 'info', text1: 'Đã lưu bản nháp, chưa gửi duyệt', text2: failure.message } };
  }
  return { issues: [], code: '', error: '', done: true, toast: { type: result.status === 'unchanged' ? 'info' : 'success',
    text1: result.status === 'unchanged' ? 'Không có thay đổi cần lưu' : result.status === 'submitted' ? 'Đã gửi sản phẩm duyệt' : existing ? 'Đã cập nhật bản nháp' : 'Đã lưu bản nháp' } };
}
async function reloadSavedProduct(query: Pick<ReturnType<typeof useSellerProduct>, 'refetch'>, apply: (product: SellerProduct) => void, fail: () => void) {
  const fresh = await query.refetch();
  if (!fresh.data || fresh.error) { fail(); return; }
  apply(fresh.data);
  return fresh.data;
}
export function useProductEditorActions(form: UseFormReturn<ProductDraft>, config: SellerProductConfig, schema: SellerProductFormSchema | undefined, product: SellerProduct | undefined, busy: boolean, navigation: { requestConfirm: RequestProductConfirmation; onIssues: (issues: ProductIssue[]) => void; uploads?: ProductExitUploads }) {
  const [issues, setIssues] = useState<ProductIssue[]>([]), [error, setError] = useState(''), [errorCode, setErrorCode] = useState('');
  const mutation = useProductSave(product, schema), logistics = useProductLogistics(), lock = useRef(false);
  const [pendingAction, setPendingAction] = useState<'save' | 'submit'>();
  const openDetail = useProductExit(form.formState.isDirty, busy || mutation.isPending || !!pendingAction, navigation.requestConfirm, navigation.uploads);
  const reportIssues = (next: ProductIssue[]) => { setIssues(next); navigation?.onIssues(next); };
  const [savedId, setSavedId] = useState<string>();
  const savedQuery = useSellerProduct(savedId ?? product?.id);
  const reloadProduct = () => reloadSavedProduct(savedQuery,
    fresh => { mutation.resetProduct(fresh); form.reset(draftFromProduct(fresh)); setError(''); setErrorCode(''); setIssues([]); },
    () => setError('Không tải được phiên bản mới. Vui lòng thử lại.'));
  async function save(submit: boolean) {
    if (lock.current || busy || navigation.uploads?.isBlocked() || !schema) return;
    const draft = form.getValues(), errors = validateProductDraft(draft, schema, config, true, product?.inventory);
    if (submit && logistics.isSuccess) errors.push(...validateShippingOptions(draft.shipping, logistics.data, config.codAvailable));
    if (submit && !logistics.isSuccess) { setError('Hãy tải lại cấu hình vận chuyển trước khi gửi duyệt. Bạn vẫn có thể lưu nháp.'); return; }
    reportIssues(errors); setError(''); setErrorCode('');
    if (errors.length) return;
    lock.current = true;
    setPendingAction(submit ? 'submit' : 'save');
    try {
      const parsed = await form.trigger();
      if (!parsed) { setError('Giá trị nhập không hợp lệ. Kiểm tra các ô số.'); return; }
      if (navigation.uploads?.isBlocked()) return;
      const result = await mutation.mutateAsync({ body: draftPayload(draft, product?.inventory), submit });
      setSavedId(result.product.id);
      const feedback = saveFeedback(result, !!product);
      if (!feedback.done) { reportIssues(feedback.issues); setErrorCode(feedback.code); setError(feedback.error); }
      else form.reset(draft);
      Toast.show(feedback.toast);
      if (feedback.done) openDetail();
    } catch (e) {
      const failure = productError(e); reportIssues(failure.issues); setError(failure.message); setErrorCode(failure.code);
    } finally { lock.current = false; setPendingAction(undefined); }
  }
  const confirmSubmit = () => navigation.requestConfirm({ title: 'Gửi sản phẩm kiểm duyệt?', message: 'Sản phẩm sẽ được khóa chỉnh sửa trong thời gian chờ duyệt.', cancelLabel: 'Để sau', confirmLabel: 'Gửi duyệt', onConfirm: () => save(true) });
  return { issues, error, errorCode, setError, save, confirmSubmit, busy: mutation.isPending || !!pendingAction, pendingAction, savedId, openDetail, reloadProduct };
}
