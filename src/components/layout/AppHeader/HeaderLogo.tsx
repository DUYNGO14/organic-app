import { Image } from "expo-image";
import { Pressable, View } from "react-native";

export function HeaderLogo({ onPress }: { onPress: () => void }) {
  return (
    <Pressable testID="app-header-logo" accessibilityRole="button" accessibilityLabel="ADIGO · Về trang chủ"
      onPress={onPress} className="h-12 w-12 items-center justify-center rounded-lg active:bg-surface-soft">
      <View className="h-10 w-10 items-center justify-center rounded ">
        <Image accessible={false} source={require("@/assets/images/logo-adigo/logo-adigo.png")}
          contentFit="contain" style={{ width: 33, height: 30 }} />
      </View>
    </Pressable>
  );
}
