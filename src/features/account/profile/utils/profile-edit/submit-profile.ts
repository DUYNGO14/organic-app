import type { useProfileEditState } from "@/features/account/profile/hooks/use-profile-edit-state";
import {
type ProfileFormValues
} from "@/features/account/profile/schemas/profile.schema";
import type { createFinishSave } from "@/features/account/profile/utils/profile-edit/finish-save";
import { getMediaUploadErrorMessage } from "@/features/media";
import Toast from "react-native-toast-message";
export function createSubmitProfile(context: Pick<ReturnType<typeof useProfileEditState>, "t" | "avatarUpload" | "selectedAvatar" | "avatarUri"> & { finishSave: ReturnType<typeof createFinishSave> }) {
  const { t, avatarUpload, selectedAvatar, avatarUri, finishSave } = context;
  return function submitProfile(values: ProfileFormValues) {
    if(!selectedAvatar) {
      finishSave(values, avatarUri);
      return;
    }

    avatarUpload.mutate(selectedAvatar, {
      onSuccess: (uploadedAvatarUri) => finishSave(values, uploadedAvatarUri),
      onError: (error) =>
        Toast.show({
          type: "error",
          text1: t("account.profileUploadFailed"),
          text2: getMediaUploadErrorMessage(error, t("account.profileUploadFallback")),
        }),
    });
  };
}
