import { PrimaryBtn } from "@/components/common";
import { useAppColors } from "@/hooks/use-app-colors";
import { farmImageUrls } from "@/features/farm/api/fixtures/farm-images";
import { router } from "expo-router";
import { ShoppingCart, Sparkles } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Image } from "expo-image";
import { Text, View } from "react-native";

export function FeaturedChickenCard() {
  const { t } = useTranslation();
  const colors = useAppColors();

  return (
    <View className="mx-4 mt-4 flex-row overflow-hidden rounded-lg border border-card-border bg-surface">
      <View className="relative min-h-[144px] w-28 self-stretch bg-surface-container">
        <Image
          accessibilityLabel={t("home.chickenFarmImage")}
          cachePolicy="disk"
          contentFit="cover"
          source={{ uri: farmImageUrls.freeRangeChickens }}
          style={{ position: "absolute", width: "100%", height: "100%" }}
          transition={200}
        />
      </View>

      <View className="min-w-0 flex-1 justify-center gap-1.5 p-3">
        <View className="flex-row items-center gap-1">
          <Sparkles color={colors.primary} size={13} />
          <Text className="font-vietnam text-label-sm text-primary">
            {t("home.newProduct")}
          </Text>
        </View>
        <View className="gap-1">
          <Text numberOfLines={1} className="font-vietnam text-title-md text-ink">
            {t("home.thienThaoChicken")}
          </Text>
          <Text numberOfLines={2} className="font-vietnam text-body-sm text-muted">
            {t("home.thienThaoChickenDescription")}
          </Text>
        </View>
        <PrimaryBtn
          title={t("home.orderThienThaoChicken")}
          variant="ghost"
          className="min-h-12 self-start px-0"
          labelClassName="text-label-md text-primary"
          trailingIcon={<ShoppingCart color={colors.primary} size={18} />}
          onPress={() => router.push({ pathname: "/(product)/product/[productId]", params: { productId: "thien-thao-chicken" } })}
        />
      </View>
    </View>
  );
}
