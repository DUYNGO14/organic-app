import { useAvatarUpload } from "@/features/account/profile/hooks/use-avatar-upload";
import {
  profileFormSchema,
  type ProfileFormValues,
} from "@/features/account/profile/schemas/profile.schema";
import { genders } from "@/features/account/profile/utils/profile-form-options";
import { getUserAvatarUri } from "@/features/account/profile/utils/user-avatar";
import { useAuthStore } from "@/features/auth/public";
import { useAppColors } from "@/hooks/use-app-colors";
import type { AuthSession } from "@/types/user";
import { zodResolver } from "@hookform/resolvers/zod";
import type { ImagePickerAsset } from "expo-image-picker";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
export function useProfileEditState({
  session,
  onClose,
}: {
  session: AuthSession;
  onClose: () => void;
}) {
  const { t, i18n } = useTranslation();
  const colors = useAppColors();
  const { bottom } = useSafeAreaInsets();
  const setSession = useAuthStore((state) => state.setSession);
  const avatarUpload = useAvatarUpload();
  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    mode: "onTouched",
    reValidateMode: "onChange",
    defaultValues: {
      name: session.userData?.name ?? "",
      phone: session.phone ?? "",
      email: session.userData?.email ?? "",
      birthDate:
        typeof session.userData?.birthDate === "string"
          ? session.userData.birthDate
          : "",
      gender:
        genders.find((option) => option.value === session.userData?.gender)
          ?.value ?? "",
    },
  });
  const gender = useWatch({ control: form.control, name: "gender" });
  const [showPhotoOptions, setShowPhotoOptions] = useState(false);
  const [cameraSettingsVisible, setCameraSettingsVisible] = useState(false);
  const [selectedAvatar, setSelectedAvatar] = useState<ImagePickerAsset | null>(
    null,
  );
  const [avatarUri, setAvatarUri] = useState(
    getUserAvatarUri(session.userData?.avatarUri),
  );
  return { session, onClose, t, i18n, colors, bottom, setSession, avatarUpload, form, gender, showPhotoOptions, setShowPhotoOptions, cameraSettingsVisible, setCameraSettingsVisible, selectedAvatar, setSelectedAvatar, avatarUri, setAvatarUri };
}
