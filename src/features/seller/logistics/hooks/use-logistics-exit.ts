import { useRef, useState } from 'react';
import { usePreventRemove } from 'expo-router';

export function useLogisticsExit(dirty: boolean, busy: boolean) {
  const [visible, setVisible] = useState(false);
  const repeat = useRef<(() => void) | null>(null);
  const bypass = useRef(false);
  const disable = usePreventRemove(dirty || busy, ({ repeat: next }) => {
    if (bypass.current) { next(); return; }
    if (busy) return;
    repeat.current = next;
    setVisible(true);
  });
  return {
    allow: () => { bypass.current = true; disable(); },
    confirmation: {
      visible, title: 'Rời khỏi biểu mẫu?', message: 'Các thay đổi chưa lưu sẽ bị mất.',
      confirmLabel: 'Rời khỏi', cancelLabel: 'Ở lại', variant: 'danger' as const,
      onClose: () => setVisible(false), onConfirm: () => { bypass.current = true; disable(); repeat.current?.(); },
    },
  };
}
