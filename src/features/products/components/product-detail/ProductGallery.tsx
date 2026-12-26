import { type ProductDetailSpec } from "@/fixtures/products/product-detail.types";
import { useAppColors } from "@/hooks/use-app-colors";
import { useAppTranslation } from "@/localization/content";
import type { Product } from "@/types/product";
import { Image } from "expo-image";
import { ImageOff } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";

type ProductGalleryProps = {
  product: Product;
  spec: ProductDetailSpec;
  imageIndex: number;
  onImageSelect: (index: number) => void;
};

export function ProductGallery({ product, spec, imageIndex, onImageSelect }: ProductGalleryProps) {
  const { t, localize } = useAppTranslation();
  const colors = useAppColors();
  const [failedImages, setFailedImages] = useState<Set<string | number>>(new Set());
  const gallery = spec.gallery.length ? spec.gallery : [product.image];
  const currentImage = gallery[imageIndex] ?? gallery[0];
  const failed = failedImages.has(currentImage);

  return (
    <View testID="product-detail-gallery" className="bg-surface">
      <View className="relative aspect-[5/4] w-full overflow-hidden bg-surface-soft">
        {failed ? (
          <View accessibilityLabel="Ảnh sản phẩm chưa khả dụng" className="flex-1 items-center justify-center gap-2">
            <ImageOff size={32} color={colors.muted} />
            <Text className="font-vietnam text-body-sm text-muted">Chưa tải được ảnh</Text>
          </View>
        ) : (
          <Image accessibilityLabel={localize(product.name)} cachePolicy="disk" contentFit="contain"
            source={currentImage} style={{ width: "100%", height: "100%" }} transition={150}
            onError={() => setFailedImages((previous) => new Set(previous).add(currentImage))} />
        )}
        <View className="absolute bottom-3 right-3 rounded-full bg-photo-scrim/60 px-2 py-1">
          <Text className="font-vietnam text-label-sm text-on-photo">{imageIndex + 1}/{gallery.length}</Text>
        </View>
        {gallery.length > 1 ? (
          <ScrollView horizontal className="absolute bottom-1 left-2 right-16" showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 4, padding: 4 }}>
            {gallery.map((image, index) => (
              <Pressable key={index} accessibilityRole="button"
                accessibilityLabel={t("products.viewPhoto", { value: index + 1 })}
                aria-selected={imageIndex === index}
                accessibilityState={{ selected: imageIndex === index }} onPress={() => onImageSelect(index)}
                className={imageIndex === index
                  ? "h-12 w-12 overflow-hidden rounded-lg border-2 border-primary bg-surface p-0.5"
                  : "h-12 w-12 overflow-hidden rounded-lg border border-card-border bg-surface p-0.5"}>
                <Image contentFit="cover" source={image} style={{ width: "100%", height: "100%" }} />
              </Pressable>
            ))}
          </ScrollView>
        ) : null}
      </View>
    </View>
  );
}
