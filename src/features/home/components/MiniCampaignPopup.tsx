import type { HomeMiniCampaign } from "@/features/home/api/fixtures/home.data";
import { useAppColors } from "@/hooks/use-app-colors";
import { Image } from "expo-image";
import { X } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, View, useWindowDimensions } from "react-native";

const FIRST_POPUP_DELAY_MS = 0;
const NEXT_POPUP_DELAY_MS = 30000; // 40 seconds

type MiniCampaignPopupProps = {
  campaigns: readonly HomeMiniCampaign[];
  paused?: boolean;
  onCampaignPress: (campaign: HomeMiniCampaign) => void;
};

export function MiniCampaignPopup({
  campaigns,
  paused = false,
  onCampaignPress,
}: MiniCampaignPopupProps) {
  const { t } = useTranslation();
  const colors = useAppColors();
  const { width } = useWindowDimensions();
  const [campaignIndex, setCampaignIndex] = useState(0);
  const [visible, setVisible] = useState(false);
  const hasShownPopup = useRef(false);
  const campaign = campaigns[campaignIndex];
  const popupWidth = Math.min(width * 0.42, 90);

  useEffect(() => {
    if (paused || visible || campaigns.length === 0) return;

    const delay = hasShownPopup.current
      ? NEXT_POPUP_DELAY_MS
      : FIRST_POPUP_DELAY_MS;
    const timer = setTimeout(() => {
      hasShownPopup.current = true;
      setVisible(true);
    }, delay);

    return () => clearTimeout(timer);
  }, [campaigns.length, campaignIndex, paused, visible]);

  function dismissAndAdvance() {
    hasShownPopup.current = true;
    setVisible(false);
    if (campaigns.length > 1) {
      setCampaignIndex((current) => (current + 1) % campaigns.length);
    }
  }

  if (paused || !visible || !campaign) return null;

  return (
    <View
      pointerEvents="box-none"
      className="absolute bottom-2 right-2 z-50"
      style={{ width: popupWidth, aspectRatio: 1 }}
    >
      <Pressable
        accessibilityLabel={t(campaign.accessibilityLabel)}
        accessibilityRole="button"
        className="absolute inset-0"
        onPress={() => onCampaignPress(campaign)}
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
