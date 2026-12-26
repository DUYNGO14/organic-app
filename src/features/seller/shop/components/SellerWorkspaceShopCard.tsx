import { router } from "expo-router";
import { Image } from "expo-image";
import { ChevronRight, CircleAlert, CircleCheck, Store } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { useState } from "react";
import { useAppColors } from "@/hooks/use-app-colors";
import { resolveMediaUrl } from "@/features/media";
import type { SellerOnboardingStatus } from "@/features/seller/contracts/seller-status.schema";

export function SellerWorkspaceShopCard({ status }: { status: SellerOnboardingStatus }) {
  const colors = useAppColors();
  const [logoFailed, setLogoFailed] = useState(false), [coverFailed, setCoverFailed] = useState(false);
  const seller = status.seller;
  const active = seller?.status === "ACTIVE";
  const suspended = seller?.status === "SUSPENDED";
  const state = seller?.status === "SUSPENDED" ? "Tạm ngưng" : seller?.status === "CLOSED" ? "Đã đóng" : "Đang hoạt động";
  const stateClass = active ? "text-primary" : suspended ? "text-warning" : "text-muted";
  const stateColor = active ? colors.primary : suspended ? colors.warning : colors.muted;
  const logo = resolveMediaUrl(seller?.shopInfo?.logoUrl ?? seller?.shopInfo?.logoPath);
  const cover = resolveMediaUrl(seller?.shopInfo?.coverUrl ?? seller?.shopInfo?.coverPath);
  return (
    <View className="mb-4 overflow-hidden rounded-lg border border-card-border bg-surface">
      <View className="w-full items-center justify-center overflow-hidden bg-primary-container" style={{ aspectRatio: 3.4 }}>
        {cover && !coverFailed ? <Image source={{ uri: cover }} contentFit="cover" onError={() => setCoverFailed(true)} style={{ width: "100%", height: "100%" }} /> : null}
      </View>
      <View className="gap-3 p-4">
        <View className="flex-row items-center gap-3">
          <View className="h-12 w-12 items-center justify-center overflow-hidden rounded-full border border-card-border bg-primary-container">
            {logo && !logoFailed ? <Image source={{ uri: logo }} contentFit="cover" onError={() => setLogoFailed(true)} style={{ width: 48, height: 48 }} /> : <Store size={23} color={colors.primary} />}
          </View>
          <View className="min-w-0 flex-1 gap-1">
            <Text numberOfLines={1} className="font-vietnam text-title-md text-ink">{seller?.shopInfo?.name || "Gian hàng của bạn"}</Text>
            {seller?.code ? <Text className="font-vietnam text-body-sm text-muted">Mã gian hàng · {seller.code}</Text> : null}
            <View className="flex-row items-center gap-1.5">
              {active ? <CircleCheck size={14} color={stateColor} /> : <CircleAlert size={14} color={stateColor} />}
              <Text className={`font-vietnam text-label-sm ${stateClass}`}>{state}</Text>
            </View>
          </View>
        </View>
        <Pressable accessibilityRole="button" onPress={() => router.push("/seller-shop")} className="min-h-12 flex-row items-center justify-between border-t border-border pt-2">
          <Text className="font-vietnam text-label-md text-primary">Thông tin shop</Text>
          <ChevronRight size={18} color={colors.primary} />
        </Pressable>
      </View>
    </View>
  );
}
