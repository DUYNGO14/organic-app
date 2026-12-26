import { useProfileEditState } from "@/features/account/profile/hooks/use-profile-edit-state";
import { createFinishSave } from "@/features/account/profile/utils/profile-edit/finish-save";
import { createSelectAvatar } from "@/features/account/profile/utils/profile-edit/select-avatar";
import { createSubmitProfile } from "@/features/account/profile/utils/profile-edit/submit-profile";
import type { AuthSession } from "@/types/user";
export function useProfileEdit({
  session,
  onClose,
}: {
  session: AuthSession;
  onClose: () => void;
}) {
  const state = useProfileEditState({ session, onClose });
  const { t, i18n, colors, bottom, setSession, avatarUpload, form, gender, showPhotoOptions, setShowPhotoOptions, cameraSettingsVisible, setCameraSettingsVisible, selectedAvatar, setSelectedAvatar, avatarUri, setAvatarUri } = state;
  const selectAvatar = createSelectAvatar({ t, setShowPhotoOptions, setCameraSettingsVisible, setSelectedAvatar, setAvatarUri });
  const finishSave = createFinishSave({ session, onClose, t, setSession, gender, avatarUri });
  const submitProfile = createSubmitProfile({ t, avatarUpload, selectedAvatar, avatarUri, finishSave });
  return { session, onClose, t, i18n, colors, bottom, setSession, avatarUpload, form, gender, showPhotoOptions, setShowPhotoOptions, cameraSettingsVisible, setCameraSettingsVisible, selectedAvatar, setSelectedAvatar, avatarUri, setAvatarUri, selectAvatar, finishSave, submitProfile };
}
