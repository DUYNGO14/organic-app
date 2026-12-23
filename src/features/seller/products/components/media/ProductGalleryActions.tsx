import { View } from 'react-native';
import { AppSheet } from '@/components/common/BottomSheet';
import { PrimaryBtn } from '@/components/common';

export function ProductGalleryActions({ index, count, onMove, onClose }: {
  index: number; count: number; onMove: (offset: number) => void; onClose: () => void;
}) {
  const move = (offset: number) => { onClose(); onMove(offset); };
  return <AppSheet onDismiss={onClose} fullWindowOnIOS header={{ title: `Ảnh sản phẩm ${index + 1}` }}>
    <View className="gap-2 px-4 pb-6 pt-3">
      {index > 0 ? <>
        <PrimaryBtn fullWidth title="Đặt làm ảnh bìa" variant="ghost" onPress={() => move(-index)} />
        <PrimaryBtn fullWidth title="Chuyển lên trước" variant="ghost" onPress={() => move(-1)} />
      </> : null}
      {index < count - 1 ? <PrimaryBtn fullWidth title="Chuyển ra sau" variant="ghost" onPress={() => move(1)} /> : null}
    </View>
  </AppSheet>;
}
