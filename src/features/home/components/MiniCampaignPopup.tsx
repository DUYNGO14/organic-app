import { miniCampaignConfig } from "@/features/home/config/mini-campaign.config";
import { useAppColors } from "@/hooks/use-app-colors";
import { Image } from "expo-image";
import { X } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { Platform, Pressable, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type MiniCampaignPopupProps = {
  image: string | number;
  label: string;
  onCampaignPress: () => void;
  onClose: () => void;
  onImageLoad: () => void;
  onImageError: () => void;
};

export function MiniCampaignPopup({
  image,
  label,
  onCampaignPress,
  onClose,
  onImageLoad,
  onImageError,
}: MiniCampaignPopupProps) {
  const { t } = useTranslation();
  const colors = useAppColors();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const popupWidth = Math.min(width * 0.42, miniCampaignConfig.maxWidth);
  const tabBarHeight = miniCampaignConfig.tabBarHeight[Platform.OS as keyof typeof miniCampaignConfig.tabBarHeight] ?? miniCampaignConfig.tabBarHeight.web;

  return (
    <View
      pointerEvents="box-none"
      className="absolute z-50"
      style={{
        bottom: insets.bottom + tabBarHeight + miniCampaignConfig.edgeGap,
        right: miniCampaignConfig.edgeGap,
        width: popupWidth,
        aspectRatio: 1,
      }}
    >
      <Pressable
        accessibilityLabel={label}
        accessibilityRole="button"
        className="absolute inset-0"
        onPress={onCampaignPress}
      >
        <Image
          accessibilityElementsHidden
          cachePolicy="disk"
          contentFit="contain"
          source={typeof image === "string" ? { uri: image } : image}
          onLoad={onImageLoad}
          onError={onImageError}
          style={{ width: "100%", height: "100%" }}
          transition={180}
        />
      </Pressable>
      <Pressable
        accessibilityLabel={t("home.closeMiniCampaign")}
        accessibilityRole="button"
        className="absolute right-0 top-0 h-12 w-12 items-end justify-start"
        onPress={onClose}
      >
        <View className="h-7 w-7 items-center justify-center rounded-md bg-danger">
          <X color={colors.onDanger} size={18} />
        </View>
      </Pressable>
    </View>
  );
}
