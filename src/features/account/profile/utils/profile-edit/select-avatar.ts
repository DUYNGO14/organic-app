import type { useProfileEditState } from "@/features/account/profile/hooks/use-profile-edit-state";
import { pickAccountImage,validateAccountImage } from "@/features/media";
import Toast from "react-native-toast-message";
export function createSelectAvatar(context: Pick<ReturnType<typeof useProfileEditState>, "t" | "setShowPhotoOptions" | "setCameraSettingsVisible" | "setSelectedAvatar" | "setAvatarUri">) {
  const { t, setShowPhotoOptions, setCameraSettingsVisible, setSelectedAvatar, setAvatarUri } = context;
  return async function selectAvatar(source: "camera" | "library") {
    try {
      const result = await pickAccountImage("avatar", source);
      if(result.status === "permission-denied") {
        if(result.canAskAgain) {
          Toast.show({
            type: "error",
            text1: t("account.profileCameraPermissionDenied"),
          });
        } else {
          setCameraSettingsVisible(true);
        }
        return;
      }
      if(result.status === "selected") {
        const { asset } = result;
        const validation = validateAccountImage(asset);
        if(!validation.valid && validation.reason === "too-large") {
          Toast.show({
            type: "error",
            text1: t("account.profileUploadFileTooLarge"),
          });
          return;
        }
        if(!validation.valid && validation.reason === "invalid-type") {
          Toast.show({ type: "error", text1: t("account.profileUploadTypeInvalid") });
          return;
        }
        if(!validation.valid) {
          Toast.show({ type: "error", text1: t("account.profileImageSizeUnavailable") });
          return;
        }

        setSelectedAvatar({ ...asset, mimeType: validation.mimeType });
        setAvatarUri(asset.uri);
        setShowPhotoOptions(false);
      }
    } catch {
      Toast.show({
        type: "error",
        text1: t("account.profilePhotoPickerFailed"),
      });
    }
  };
}
