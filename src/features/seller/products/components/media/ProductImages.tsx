import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { ImagePlus } from "lucide-react-native";
import { useAppColors } from "@/hooks/use-app-colors";
import type { useProductImages } from "@/features/seller/products/hooks/use-product-images";
import { ProductUploadTask } from '@/features/seller/products/components/media/ProductUploadTask';
import { ProductGalleryItem } from "@/features/seller/products/components/media/ProductGalleryItem";
import { FieldFrame } from '@/components/common';
import { useProductFieldError } from '@/features/seller/products/hooks/use-product-field-error';
export function ProductImages({
  model,
  maxImages,
  disabled,
  error: uploadError,
}: {
  model: ReturnType<typeof useProductImages>;
  maxImages: number;
  disabled: boolean;
  error?: string;
}) {
  const colors = useAppColors();
  const fieldError = useProductFieldError('mediaIds');
  const error = uploadError || fieldError;
  const failed = model.jobs.find(job => job.status === 'failed');
  const pending = model.jobs.filter(job => job.status === 'checking' || job.status === 'queued' || job.status === 'uploading').length;
  return (
    <FieldFrame error={error}>
      <View className="flex-row justify-between">
        <Text className="font-vietnam text-label-md text-ink">
          Ảnh sản phẩm <Text className="text-danger">*</Text>
        </Text>
        <Text className="font-vietnam text-body-sm text-muted">
          {model.jobs.length}/{maxImages} ảnh
        </Text>
      </View>
      <Text className="font-vietnam text-body-sm text-muted">
        Tối thiểu 600×600 px, tối đa 10 MB (JPG, JPEG, PNG, WEBP). Ảnh thực tế,
        không phóng đại.
      </Text>
      <ScrollView
        horizontal
        keyboardShouldPersistTaps="handled"
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 8 }}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Thêm ảnh sản phẩm"
          disabled={disabled || model.picking || model.jobs.length >= maxImages}
          onPress={() => void model.pickImage()}
          className={`h-24 w-24 items-center justify-center rounded-md border border-dashed ${error ? 'border-danger bg-danger-container' : 'border-primary bg-primary-container'}`}
        >
          {model.picking ? <ActivityIndicator size="small" color={colors.primary} /> : <ImagePlus size={22} color={colors.primary} />}
          <Text className="mt-1 font-vietnam text-label-sm text-primary">
            {model.picking ? 'Đang chọn' : 'Thêm ảnh'}
          </Text>
        </Pressable>
        {model.jobs.map((job, index) => job.status === 'ready' ? (
          <ProductGalleryItem
            key={job.key}
            uri={job.asset.uri || undefined}
            index={index}
            count={model.jobs.length}
            disabled={disabled}
            onRemove={() => model.remove(job.key)}
            onMove={(offset) => model.move(job.key, offset)}
          />
        ) : <ProductUploadTask key={job.key} job={job} image disabled={disabled} onCancel={() => model.remove(job.key)} onRetry={() => model.retry(job.key)} />)}
      </ScrollView>
      {failed ? <Text accessibilityRole="alert" className="font-vietnam text-body-sm text-danger">{failed.error} Chạm vào ảnh lỗi để thử lại hoặc nhấn × để bỏ.</Text> : null}
      <Text className="font-vietnam text-body-sm text-muted">
        {pending ? `Đã tải ${model.images.length}/${model.jobs.length} ảnh. Bạn có thể tiếp tục nhập thông tin.` : 'Chạm vào ảnh để đổi thứ tự hoặc chọn ảnh bìa.'}
      </Text>
    </FieldFrame>
  );
}
