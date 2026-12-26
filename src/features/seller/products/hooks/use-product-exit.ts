import { useState } from 'react';
import { router, usePreventRemove } from 'expo-router';
import type { RequestProductConfirmation } from '@/features/seller/products/hooks/use-product-confirmation';
export type ProductExitUploads = { blocked?: boolean; isBlocked: () => boolean; cancel: () => void };
export function useProductExit(dirty: boolean, busy: boolean, requestConfirm: RequestProductConfirmation, uploads?: ProductExitUploads) {
  const [leaving, setLeaving] = useState(false);
  const disable = usePreventRemove(!leaving && (dirty || busy || !!(uploads?.blocked ?? uploads?.isBlocked())), ({ repeat }) => {
    if (busy) { requestConfirm({ title: 'Đang xử lý', message: 'Vui lòng chờ quá trình tải tệp hoặc lưu hoàn tất.', confirmLabel: 'Đã hiểu', showCancel: false, onConfirm: () => {} }); return; }
    requestConfirm({ title: 'Rời khỏi biểu mẫu?', message: uploads?.isBlocked() ? 'Các lượt tải tệp còn lại sẽ bị hủy và thay đổi chưa lưu sẽ bị mất.' : 'Các thay đổi chưa lưu sẽ bị mất.', cancelLabel: 'Ở lại',
      confirmLabel: 'Rời khỏi', variant: 'danger', onConfirm: () => { uploads?.cancel(); setLeaving(true); repeat(); } });
  });
  return (productId?: string) => {
    setLeaving(true); disable();
    if (productId) router.replace({ pathname: '/seller-product-detail', params: { productId } });
    else router.dismissTo('/seller-products');
  };
}
