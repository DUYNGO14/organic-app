import type { useProfileEditState } from "@/features/account/profile/hooks/use-profile-edit-state";
import {
type ProfileFormValues
} from "@/features/account/profile/schemas/profile.schema";
import Toast from "react-native-toast-message";
export function createFinishSave(context: Pick<ReturnType<typeof useProfileEditState>, "session" | "onClose" | "t" | "setSession" | "gender" | "avatarUri">) {
  const { session, onClose, t, setSession } = context;
  return function finishSave(
    values: ProfileFormValues,
    savedAvatarUri: string | undefined,
  ) {
    setSession({
      ...session,
      phone: values.phone,
      userData: {
        ...session.userData,
        name: values.name,
        email: values.email || undefined,
        avatarUri: savedAvatarUri,
        birthDate: values.birthDate || undefined,
        gender: values.gender || undefined,
      },
    });
    Toast.show({ type: "success", text1: t("account.profileSaveSuccess") });
    onClose();
  };
}
