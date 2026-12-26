import { IconButton,PrimaryBtn } from "@/components/common";
import { AppSheet,SheetFooter } from "@/components/common/BottomSheet";
import { SheetTextInput } from "@/components/forms/Input/SheetTextInput";
import { OrderReviewRating } from "@/features/orders/components/OrderReviewRating";
import { ReviewPhotoCamera } from "@/features/orders/components/ReviewPhotoCamera";
import { useOrderReview } from "@/features/orders/hooks/use-order-review";
import { maxReviewPhotos,OrderReview,snapPoints } from "@/features/orders/utils/order-review-options";
import { type CustomerOrder } from "@/fixtures/orders/orders.data";
import { BottomSheetScrollView } from "@gorhom/bottom-sheet";
import { Image } from "expo-image";
import { Camera,X } from "lucide-react-native";
import {
Keyboard,
Pressable,
StyleSheet,
Text,
View,
} from "react-native";
export function OrderReviewSheet({
  order,
  onClose,
  onSubmit,
}: {
  order: CustomerOrder;
  onClose: () => void;
  onSubmit: (review: OrderReview) => void;
}) {
  const model = useOrderReview({ order, onClose, onSubmit });
  const { t, sheet, handleDismiss, firstItem, localize, rating, colors, comment, setComment, photoUris, setPhotoUris, setCameraOpen, pendingReviewRef, dismiss, cameraOpen } = model;
  return (
    <AppSheet
      header={{
        title: t("orders.reviewYourOrder"),
        actionLabel: t("orders.closeReview"),
        subtitle: `#${order.id}`,
      }}
      ref={sheet}
      snapPoints={snapPoints}
      enableContentPanningGesture={false}
      onDismiss={handleDismiss}
    >
      <BottomSheetScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 16, paddingBottom: 24 }}
      >
        <View className="gap-5">
          <View className="flex-row items-center gap-3 rounded-lg bg-surface-soft p-3">
            <View className="h-16 w-16 overflow-hidden rounded bg-surface-container">
              <Image
                source={firstItem.product.image}
                contentFit="cover"
                style={StyleSheet.absoluteFill}
              />
            </View>
            <View className="min-w-0 flex-1 gap-1">
              <Text
                numberOfLines={2}
                className="font-vietnam text-body-emphasis text-ink"
              >
                {localize(firstItem.product.name)}
              </Text>
              <Text className="font-vietnam text-body-sm text-muted">
                {order.items.length > 1
                  ? t("orders.andMoreItems", { count: order.items.length - 1 })
                  : localize(firstItem.product.subtitle)}
              </Text>
            </View>
          </View>

          <OrderReviewRating model={model} />

          <View className="gap-2">
            <View className="flex-row items-center justify-between gap-2">
              <Text className="font-vietnam text-label-md text-ink">
                {t("orders.yourReview")}</Text>
              <Text className="font-vietnam text-label-sm text-muted">
                {comment.length}/500
              </Text>
            </View>
            <SheetTextInput
              accessibilityLabel={t("orders.orderReview")}
              className="min-h-28 rounded-lg border border-border-strong bg-surface-container-low px-4 py-3 font-vietnam text-body-md text-ink"
              maxLength={500}
              multiline

              onChangeText={setComment}

              placeholder={t("orders.tellUsAboutFreshnessPackagingAnd")}
              placeholderTextColor={colors.muted}
              textAlignVertical="top"
              value={comment}
            />
          </View>

          <View className="gap-2">
            <View className="flex-row items-center justify-between gap-2">
              <Text className="font-vietnam text-label-md text-ink">
                {t("orders.productPhotos")}</Text>
              <Text className="font-vietnam text-label-sm tabular-nums text-muted">
                {photoUris.length}/{maxReviewPhotos}
              </Text>
            </View>
            <View className="flex-row flex-wrap gap-2">
              {photoUris.map((uri, index) => (
                <View
                  key={uri}
                  className="h-20 w-20 overflow-hidden rounded-lg bg-surface-container"
                >
                  <Image
                    accessibilityLabel={t("orders.productPhoto", { value: index + 1 })}
                    contentFit="cover"
                    source={uri}
                    style={StyleSheet.absoluteFill}
                  />
                  <IconButton
                    className="absolute right-1 top-1"
                    icon={<X size={16} color={colors.ink} />}
                    label={t("orders.removePhoto", { value: index + 1 })}
                    size="sm"
                    variant="outlined"
                    onPress={() =>
                      setPhotoUris((current) =>
                        current.filter((photo) => photo !== uri),
                      )
                    }
                  />
                </View>
              ))}
              {photoUris.length < maxReviewPhotos ? (
                <Pressable
                  accessibilityLabel={t("orders.takeAPhoto")}
                  accessibilityRole="button"
                  className="h-20 w-20 items-center justify-center gap-1 rounded-lg border border-dashed border-border-strong bg-surface-soft active:bg-surface-container"
                  onPress={() => {
                    Keyboard.dismiss();
                    setCameraOpen(true);
                  }}
                >
                  <Camera size={21} color={colors.primary} />
                  <Text className="font-vietnam text-label-sm text-primary">
                    {t("orders.takeAPhoto")}</Text>
                </Pressable>
              ) : null}
            </View>
          </View>
        </View>
      </BottomSheetScrollView>

      <SheetFooter>
        <PrimaryBtn
          disabled={rating === 0}
          fullWidth
          title={t("orders.submitReview")}
          onPress={() => {
            pendingReviewRef.current = {
              orderId: order.id,
              rating,
              comment: comment.trim(),
              photoUris,
            };
            dismiss();
          }}
        />
      </SheetFooter>
      {cameraOpen ? (
        <ReviewPhotoCamera
          onClose={() => setCameraOpen(false)}
          onAttach={(uri) => {
            setPhotoUris((current) =>
              current.length < maxReviewPhotos && !current.includes(uri)
                ? [...current, uri]
                : current,
            );
            setCameraOpen(false);
          }}
        />
      ) : null}
    </AppSheet>
  );
}
export type { OrderReview } from "@/features/orders/utils/order-review-options";
