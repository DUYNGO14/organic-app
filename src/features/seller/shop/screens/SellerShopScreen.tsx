import { useTranslation } from "react-i18next";
import { Input, PrimaryBtn } from "@/components/common";
import { StackHeader } from "@/components/layout";
import { useAppColors } from "@/hooks/use-app-colors";
import { Image } from "expo-image";
import { Camera, ImagePlus, Store } from "lucide-react-native";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { useSellerShopForm } from "@/features/seller/shop/hooks/use-seller-shop-form";
import { SellerShopLink } from "@/features/seller/shop/components/SellerShopLink";

export default function SellerShopScreen() {
  useTranslation();
  const colors = useAppColors();
  const {
    statusQuery, sellerMeQuery, seller, shopInfo, coverUrl, logoUrl,
    name, setName, description, setDescription, logo, cover,
    logoPreviewError, setLogoPreviewError, coverPreviewError, setCoverPreviewError,
    error, success, setSuccess, busy, canManage, hasChanges, pick, save,
  } = useSellerShopForm();

  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={["top", "bottom"]}>
      <StackHeader title="Thông tin shop" />
      {statusQuery.isPending || sellerMeQuery.isPending ? (
        <View className="flex-1 items-center justify-center">
          <Text className="font-vietnam text-body-md text-muted">
            Đang tải thông tin shop…
          </Text>
        </View>
      ) : statusQuery.isError || !seller ? (
        <View className="flex-1 items-center justify-center gap-3 p-6">
          <Text
            accessibilityRole="alert"
            className="text-center font-vietnam text-body-md text-danger"
          >
            Không thể tải thông tin shop.
          </Text>
          <PrimaryBtn
            title="Thử lại"
            onPress={() => {
              void statusQuery.refetch();
              void sellerMeQuery.refetch();
            }}
          />
        </View>
      ) : (
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ padding: 16, paddingBottom: 32 }}
        >
          {seller.status !== "ACTIVE" ? (
            <View className="mb-4 rounded-xl bg-warning-container p-4">
              <Text className="font-vietnam text-body-md text-warning">
                Gian hàng chưa hoạt động. Bạn có thể xem thông tin hiện tại
                nhưng chưa thể chỉnh sửa.
              </Text>
            </View>
          ) : null}
          <View className="mb-4 overflow-hidden rounded-2xl border border-card-border bg-surface">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Chỉnh sửa ảnh bìa shop"
              disabled={!canManage || busy}
              onPress={() => void pick("cover")}
              style={{ aspectRatio: 11 / 5 }}
              className="relative w-full items-center justify-center overflow-hidden bg-surface-container-high"
            >
              {(cover || coverUrl) && !coverPreviewError ? (
                <Image
                  source={{ uri: cover?.uri ?? coverUrl }}
                  contentFit={Platform.OS === "ios" ? "contain" : "cover"}
                  style={StyleSheet.absoluteFill}
                  onError={() => setCoverPreviewError(true)}
                />
              ) : (
                <View className="items-center gap-2">
                  <ImagePlus color={colors.muted} size={25} />
                  <Text className="font-vietnam text-body-sm text-muted">
                    {coverPreviewError
                      ? "Không thể xem trước ảnh bìa · Chạm để chọn lại"
                      : "Thêm ảnh bìa"}
                  </Text>
                </View>
              )}
              {canManage ? (
                <View className="absolute right-3 top-3 h-10 w-10 items-center justify-center rounded-full border border-white/60 bg-photo-scrim/70">
                  <Camera color="#fff" size={19} />
                </View>
              ) : null}
              {/* <View className="absolute bottom-3 left-3 rounded-full bg-photo-scrim/70 px-3 py-1.5">
            <Text className="font-vietnam text-label-sm text-white">Ảnh bìa shop</Text>
          </View> */}
            </Pressable>
            <View className="relative h-11 bg-surface">
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Chỉnh sửa logo shop"
                disabled={!canManage || busy}
                onPress={() => void pick("logo")}
                style={{
                  position: "absolute",
                  bottom: 0,
                  left: 16,
                  width: 88,
                  height: 88,
                  zIndex: 2,
                }}
                className="items-center justify-center overflow-hidden rounded-full border-4 border-surface bg-primary-container"
              >
                {(logo || logoUrl) && !logoPreviewError ? (
                  <Image
                    source={{ uri: logo?.uri ?? logoUrl }}
                    contentFit="cover"
                    style={StyleSheet.absoluteFill}
                    onError={() => setLogoPreviewError(true)}
                  />
                ) : (
                  <Store color={colors.primary} size={27} />
                )}
                {canManage ? (
                  <View className="absolute bottom-0 right-0 h-7 w-7 items-center justify-center rounded-full border-2 border-surface bg-primary">
                    <Camera color={colors.onPrimary} size={13} />
                  </View>
                ) : null}
              </Pressable>
              {/* <View className="min-w-0 flex-1 pt-3">
            <Text numberOfLines={1} className="font-vietnam text-headline-sm text-ink">{seller.shopInfo.name}</Text>
            <Text numberOfLines={1} className="font-vietnam text-body-md text-muted">Mã shop: {seller.code}</Text>
            {logoPreviewError ? <Text className="mt-1 font-vietnam text-body-sm text-danger">Không thể xem trước logo. Chạm vào logo để chọn lại.</Text> : null}
          </View> */}
            </View>
          </View>
          <View className="gap-4 rounded-2xl border border-card-border bg-surface p-4">
            <Text className="font-vietnam text-title-md text-ink">
              Thông tin hiển thị
            </Text>
            <Input
              label="Tên shop"
              required
              editable={Boolean(canManage) && !busy}
              value={name ?? shopInfo?.name ?? ""}
              onChangeText={(value) => {
                setName(value);
                setSuccess(false);
              }}
              maxLength={120}
            />
            <Input
              label="Mô tả shop"
              editable={Boolean(canManage) && !busy}
              value={description ?? shopInfo?.description ?? ""}
              onChangeText={(value) => {
                setDescription(value);
                setSuccess(false);
              }}
              multiline
              numberOfLines={5}
              textAlignVertical="top"
              inputClassName="min-h-32"
              placeholder="Giới thiệu shop của bạn"
            />
            {/* <Text className="font-vietnam text-body-sm text-muted">
              Logo và ảnh bìa sẽ hiển thị cùng thông tin shop trên ADIGO.
            </Text> */}
            <SellerShopLink key={shopInfo?.slug} slug={shopInfo?.slug} />
            {error ? (
              <Text
                accessibilityRole="alert"
                className="font-vietnam text-body-sm text-danger"
              >
                {error}
              </Text>
            ) : null}
            {success ? (
              <Text className="font-vietnam text-body-sm text-primary">
                Đã lưu thông tin shop.
              </Text>
            ) : null}
            <PrimaryBtn
              fullWidth
              title={canManage ? "Lưu thay đổi" : "Chỉ xem"}
              disabled={!canManage || !hasChanges || busy}
              loading={busy}
              onPress={() => void save()}
            />
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
