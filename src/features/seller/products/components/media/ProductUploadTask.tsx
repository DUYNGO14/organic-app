import { useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { FileText, ImageOff, RotateCw, X } from 'lucide-react-native';
import { IconButton } from '@/components/common';
import { useAppColors } from '@/hooks/use-app-colors';
import type { ProductUploadJob } from '@/features/seller/products/types/product-upload.types';

export function ProductUploadTask({ job, disabled, onCancel, onRetry, image = false }: {
  job: ProductUploadJob; disabled: boolean; onCancel: () => void; onRetry: () => void; image?: boolean;
}) {
  const colors = useAppColors(), failed = job.status === 'failed';
  const [failedUri, setFailedUri] = useState<string>();
  const previewLogged = useRef(false);
  const status = job.status === 'checking' ? 'Đang kiểm tra' : job.status === 'queued' ? 'Chờ tải' : 'Đang tải';
  const loaded = () => {
    if (!previewLogged.current && job.selectedAt && __DEV__) console.debug('[product-media] preview', { milliseconds: Date.now() - job.selectedAt });
    previewLogged.current = true;
  };
  if (image) return <View className={`relative h-24 w-24 overflow-hidden rounded-md border bg-surface-container ${failed ? 'border-danger' : 'border-border'}`}>
    {job.asset.uri && failedUri !== job.asset.uri ? <Image source={{ uri: job.asset.uri }} contentFit="cover" recyclingKey={job.asset.uri} style={StyleSheet.absoluteFill} onLoad={loaded} onError={() => setFailedUri(job.asset.uri)} />
      : <View className="absolute inset-0 items-center justify-center"><ImageOff size={24} color={colors.muted} /></View>}
    {failed ? <View pointerEvents="none" className="absolute inset-0 bg-photo-scrim/40" /> : null}
    {failed ? <Pressable accessibilityRole="button" accessibilityLabel="Thử tải lại ảnh" accessibilityHint={job.error} disabled={disabled} onPress={onRetry} className="absolute inset-0 items-center justify-end gap-1 pb-3">
      <RotateCw size={23} color={colors.onPhoto} /><Text className="font-vietnam text-label-sm text-on-photo">Thử lại</Text>
    </Pressable> : null}
    {!failed ? <View pointerEvents="none" className="absolute bottom-1 left-1 right-1 flex-row items-center justify-center gap-1 rounded-full bg-photo-scrim/70 px-1 py-0.5">
      {job.status === 'uploading' ? <ActivityIndicator accessibilityLabel="Đang tải ảnh lên" color={colors.onPhoto} size="small" /> : null}
      <Text accessibilityLiveRegion="polite" numberOfLines={1} className="shrink font-vietnam text-label-sm text-on-photo">{status}</Text>
    </View> : null}
    <Pressable accessibilityRole="button" accessibilityLabel={failed ? 'Bỏ ảnh lỗi' : 'Hủy tải ảnh'} disabled={disabled} onPress={onCancel} className="absolute right-0 top-0 h-12 w-12 items-center justify-center">
      <View className="h-6 w-6 items-center justify-center rounded-full bg-photo-scrim/70"><X size={14} color={colors.onPhoto} /></View>
    </Pressable>
  </View>;
  return <View className={`gap-1 rounded-md border bg-surface p-2 ${failed ? 'border-danger' : 'border-border'}`}>
    <View className="flex-row items-center gap-2">
      <View className="h-10 w-10 items-center justify-center rounded bg-surface-container"><FileText size={20} color={colors.primary} /></View>
      <View className="min-w-0 flex-1 gap-1">
        <Text numberOfLines={1} className="font-vietnam text-label-md text-ink">{job.asset.fileName || 'Tệp đã chọn'}</Text>
        <Text accessibilityLiveRegion="polite" className={`font-vietnam text-body-sm ${failed ? 'text-danger' : 'text-muted'}`}>{failed ? 'Chưa xử lý được tệp' : status}</Text>
      </View>
      {job.status === 'uploading' ? <ActivityIndicator color={colors.primary} size="small" /> : null}
      {failed ? <IconButton size="lg" label="Thử tải lại tệp" disabled={disabled} icon={<RotateCw size={19} color={colors.primary} />} onPress={onRetry} /> : null}
      <IconButton size="lg" label={failed ? 'Bỏ tệp lỗi' : 'Hủy tải tệp'} disabled={disabled} icon={<X size={19} color={colors.muted} />} onPress={onCancel} />
    </View>
    {failed ? <Text accessibilityRole="alert" className="font-vietnam text-body-sm text-danger">{job.error}</Text> : null}
  </View>;
}
