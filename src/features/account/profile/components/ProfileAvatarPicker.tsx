import type { useProfileEdit } from "@/features/account/profile/hooks/use-profile-edit";
import { Image } from "expo-image";
import {
Camera,
UserRound
} from "lucide-react-native";
import { Pressable,Text,View } from "react-native";
export function ProfileAvatarPicker({ model }: { model: ReturnType<typeof useProfileEdit> }) {
  const { t, setShowPhotoOptions, avatarUri, colors } = model;
  return (<Pressable
    accessibilityRole="button"
    accessibilityLabel={t("account.profileChangeAvatar")}
    onPress={() => setShowPhotoOptions((show) => !show)}
    className="w-full items-center gap-1 pb-1"
  >
    <View className="relative h-20 w-20 items-center justify-center rounded-full border-2 border-secondary">
      <View className="h-[68px] w-[68px] items-center justify-center overflow-hidden rounded-full bg-surface-container">
        {avatarUri ? (
          <Image
            key={avatarUri}
            source={{ uri: avatarUri }}
            contentFit="cover"
            style={{ width: "100%", height: "100%" }}
          />
        ) : (
          <UserRound size={30} color={colors.primary} />
        )}
      </View>
      <View className="absolute bottom-0 right-0 h-7 w-7 items-center justify-center rounded-full border-2 border-surface bg-primary">
        <Camera color={colors.onPrimary} size={14} />
      </View>
    </View>
    <Text className="font-vietnam text-body-sm text-muted">
      {t("account.profileAvatarTapHint")}
    </Text>
  </Pressable>);
}
