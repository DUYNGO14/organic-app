import type { HomeMiniCampaign } from "@/features/home/api/fixtures/home.data";
import { miniCampaignConfig } from "@/features/home/config/mini-campaign.config";
import { useAppColors } from "@/hooks/use-app-colors";
import { Image } from "expo-image";
import { X } from "lucide-react-native";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Platform, Pressable, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type MiniCampaignPopupProps = {
  campaigns: readonly HomeMiniCampaign[];
  onCampaignPress: (campaign: HomeMiniCampaign) => void;
};

export function MiniCampaignPopup({
  campaigns,
  onCampaignPress,
}: MiniCampaignPopupProps) {
  const { t } = useTranslation();
  const colors = useAppColors();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [campaignIndex, setCampaignIndex] = useState(0);
  const [visible, setVisible] = useState(true);
  const campaign = campaigns[campaignIndex];
  const popupWidth = Math.min(width * 0.42, miniCampaignConfig.maxWidth);
  const tabBarHeight = miniCampaignConfig.tabBarHeight[Platform.OS as keyof typeof miniCampaignConfig.tabBarHeight] ?? miniCampaignConfig.tabBarHeight.web;

  useEffect(() => {
    if (campaigns.length === 0) return;
    const timer = setTimeout(() => {
      if (visible) {
        setVisible(false);
        setCampaignIndex((current) => (current + 1) % campaigns.length);
      } else {
        setVisible(true);
      }
    }, visible ? miniCampaignConfig.visibleDurationMs : miniCampaignConfig.repeatDelayMs);
    return () => clearTimeout(timer);
  }, [campaigns.length, visible]);

  function dismissAndAdvance() {
    setVisible(false);
    if (campaigns.length > 1) {
      setCampaignIndex((current) => (current + 1) % campaigns.length);
    }
  }

  if (!visible || !campaign) return null;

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
        accessibilityLabel={t(campaign.accessibilityLabel)}
        accessibilityRole="button"
        className="absolute inset-0"
        onPress={() => {
          dismissAndAdvance();
          onCampaignPress(campaign);
        }}
      >
        <Image
          accessibilityElementsHidden
          cachePolicy="disk"
          contentFit="contain"
          source={campaign.image}
          style={{ width: "100%", height: "100%" }}
          transition={180}
        />
      </Pressable>
      <Pressable
        accessibilityLabel={t("home.closeMiniCampaign")}
        accessibilityRole="button"
        className="absolute right-0 top-0 h-12 w-12 items-end justify-start"
        onPress={dismissAndAdvance}
      >
        <View className="h-7 w-7 items-center justify-center rounded-md bg-danger">
          <X color={colors.onDanger} size={18} />
        </View>
      </Pressable>
    </View>
  );
}
