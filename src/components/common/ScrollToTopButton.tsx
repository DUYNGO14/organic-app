import { useAppColors } from "@/hooks/use-app-colors";
import { ArrowUp } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { useReducedMotion } from "react-native-reanimated";
import { IconButton } from "@/components/common/Button";

export function ScrollToTopButton({
  onPress,
}: {
  onPress: (animated: boolean) => void;
}) {
  const { t } = useTranslation();
  const { onPrimary } = useAppColors();
  const reduceMotion = useReducedMotion();

  return (
    <IconButton
      className="absolute bottom-4 right-4 z-10"
      icon={<ArrowUp color={onPrimary} size={22} />}
      label={t("common.scrollToTop")}
      size="lg"
      variant="filled"
      hitSlop={0}
      onPress={() => onPress(!reduceMotion)}
    />
  );
}
