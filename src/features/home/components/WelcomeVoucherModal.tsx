import { useAppColors } from "@/hooks/use-app-colors";
import { Image } from "expo-image";
import { useTranslation } from "react-i18next";
import { Modal, Pressable, View, useWindowDimensions } from "react-native";
import { X } from "lucide-react-native";

type WelcomeVoucherModalProps = {
  visible: boolean;
  onClose: () => void;
  onUse: () => void;
};

const vietnamesePopup = require("@/assets/images/popup/poup-chicken-vi.png");
const englishPopup = require("@/assets/images/popup/poup-chicken-en.png");

export function WelcomeVoucherModal({
  visible,
  onClose,
  onUse,
}: WelcomeVoucherModalProps) {
  const { t, i18n } = useTranslation();
  const colors = useAppColors();
  const { width, height } = useWindowDimensions();
  const isEnglish = i18n.resolvedLanguage?.startsWith("en") ?? false;
  const imageAspectRatio = isEnglish ? 756 / 1344 : 864 / 1152;
  const imageWidth = Math.max(
    1,
    Math.min(width - 40, 400, (height - 96) * imageAspectRatio),
  );
  const buttonPosition = isEnglish
    ? { top: "69%" as const, height: "7%" as const }
    : { top: "79%" as const, height: "9%" as const };

  return (
    <Modal
      animationType="fade"
      navigationBarTranslucent
      onRequestClose={onClose}
      presentationStyle="overFullScreen"
      statusBarTranslucent
      transparent
      visible={visible}
    >
      <View
        className="flex-1 items-center justify-center px-4"
        style={{ backgroundColor: `${colors.photoScrim}D9` }}
      >
        <View
          className="relative"
          style={{ width: imageWidth, aspectRatio: imageAspectRatio }}
        >
          <Image
            accessibilityLabel={t("home.thienThaoChicken")}
            contentFit="contain"
            source={isEnglish ? englishPopup : vietnamesePopup}
            style={{ width: "100%", height: "100%" }}
          />
          <Pressable
            accessibilityLabel={t("home.orderThienThaoChicken")}
            accessibilityRole="button"
            className="absolute left-[14%] w-[72%]"
            onPress={onUse}
            style={buttonPosition}
          >
          </Pressable>
        </View>

        <Pressable
          accessibilityLabel={t("cart.dismissWelcomeOffer")}
          accessibilityRole="button"
          className="mt-1 h-12 w-12 items-center justify-center rounded-full border border-on-primary/70"
          onPress={onClose}
        >
          <X color={colors.onPrimary} size={25} />
        </Pressable>
      </View>
    </Modal>
  );
}
