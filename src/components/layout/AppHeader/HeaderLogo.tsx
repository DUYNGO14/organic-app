import { Image } from "expo-image";
import { Pressable, View } from "react-native";
import { useTranslation } from "react-i18next";

export function HeaderLogo({ onPress }: { onPress: () => void }) {
  const { t } = useTranslation();
  return (
    <Pressable testID="app-header-logo" accessibilityRole="button" accessibilityLabel={t("common.adigoHome")}
      onPress={onPress} className="h-12 w-12 items-center justify-center rounded-lg active:bg-surface-soft">
      <View className="h-10 w-10 items-center justify-center rounded ">
        <Image accessible={false} source={require("@/assets/images/logo-adigo/logo-adigo.png")}
          contentFit="contain" style={{ width: 33, height: 30 }} />
      </View>
    </Pressable>
  );
}
