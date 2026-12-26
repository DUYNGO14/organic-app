import { useCallback, useState } from 'react';
import { Keyboard } from 'react-native';
import type { ConfirmModalProps } from '@/components/feedback/ConfirmModal';

type ProductConfirmation = Omit<ConfirmModalProps, 'visible' | 'onClose'>;
export type RequestProductConfirmation = (options: ProductConfirmation) => void;

export function useProductConfirmation() {
  const [prompt, setPrompt] = useState<ProductConfirmation | null>(null);
  const requestConfirm = useCallback<RequestProductConfirmation>(options => {
    Keyboard.dismiss();
    setPrompt(options);
  }, []);
  const close = useCallback(() => setPrompt(null), []);
  const confirmationProps: ConfirmModalProps = {
    title: '', confirmLabel: 'Xác nhận', onConfirm: () => {},
    ...prompt, visible: prompt !== null, onClose: close,
  };
  return { requestConfirm, confirmationProps };
}
