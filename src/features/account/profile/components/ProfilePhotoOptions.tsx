import type { useProfileEdit } from "@/features/account/profile/hooks/use-profile-edit";
import {
Camera,
ChevronRight,
ImagePlus
} from "lucide-react-native";
import { Pressable,Text,View } from "react-native";
export function ProfilePhotoOptions({ model }: { model: ReturnType<typeof useProfileEdit> }) {
  const { showPhotoOptions, selectAvatar, colors, t } = model;
  return (showPhotoOptions ? (
    <View className="gap-2 rounded-lg bg-surface-soft p-3">
      <Pressable
        accessibilityRole="button"
        onPress={() => void selectAvatar("camera")}
        className="min-h-12 flex-row items-center gap-3 rounded-lg bg-surface px-3"
      >
        <Camera color={colors.primary} size={19} />
        <View className="flex-1">
          <Text className="font-vietnam text-label-md text-ink">
            {t("account.profileTakePhoto")}
          </Text>
          <Text className="font-vietnam text-body-sm text-muted">
            {t("account.profileUseCamera")}
          </Text>
        </View>
        <ChevronRight color={colors.muted} size={18} />
      </Pressable>
      <Pressable
        accessibilityRole="button"
        onPress={() => void selectAvatar("library")}
        className="min-h-12 flex-row items-center gap-3 rounded-lg bg-surface px-3"
      >
        <ImagePlus color={colors.primary} size={19} />
        <View className="flex-1">
          <Text className="font-vietnam text-label-md text-ink">
            {t("account.profileChooseLibrary")}
          </Text>
          <Text className="font-vietnam text-body-sm text-muted">
            {t("account.profileChooseExistingPhoto")}
          </Text>
        </View>
        <ChevronRight color={colors.muted} size={18} />
      </Pressable>
    </View>
  ) : null);
}
