import { AppSheet,SheetFooter } from "@/components/common/BottomSheet";
import { PrimaryBtn } from "@/components/common/Button";
import { ConfirmModal } from "@/components/feedback/ConfirmModal";
import { AppTextInput } from "@/components/forms";
import { ProfileAvatarPicker } from "@/features/account/profile/components/ProfileAvatarPicker";
import { ProfileBirthDateField } from "@/features/account/profile/components/ProfileBirthDateField";
import { ProfilePhotoOptions } from "@/features/account/profile/components/ProfilePhotoOptions";
import { useProfileEdit } from "@/features/account/profile/hooks/use-profile-edit";
import { genders } from "@/features/account/profile/utils/profile-form-options";
import type { AuthSession } from "@/types/user";
import { BottomSheetScrollView } from "@gorhom/bottom-sheet";
import {
LockKeyhole,
UserRound
} from "lucide-react-native";
import { Controller } from "react-hook-form";
import { Linking,Pressable,Text,View } from "react-native";
import Toast from "react-native-toast-message";
export function ProfileEditSheet({
  session,
  onClose,
}: {
  session: AuthSession;
  onClose: () => void;
}) {
  const model = useProfileEdit({ session, onClose });
  const { t, bottom, colors, form, gender, avatarUpload, submitProfile, cameraSettingsVisible, setCameraSettingsVisible } = model;
  return (
    <>
      <AppSheet
        snapPoints={["90%"]}
        header={{
          title: t("account.profileUpdateTitle"),
          actionLabel: t("account.profileEditClose"),
        }}
        fullWindowOnIOS
        onDismiss={onClose}
      >
        <BottomSheetScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingTop: 12,
            paddingBottom: bottom + 20,
          }}
        >
          <View className="w-full max-w-lg gap-3">
            <ProfileAvatarPicker model={model} />
            <ProfilePhotoOptions model={model} />
            <Controller
              control={form.control}
              name="name"
              render={({ field, fieldState }) => (
                <AppTextInput
                  ref={field.ref}
                  label={t("auth.fullName")}
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                  error={
                    fieldState.error?.message
                      ? t(fieldState.error.message)
                      : undefined
                  }
                  placeholder={t("auth.enterYourFullName2")}
                  autoCapitalize="words"
                  returnKeyType="next"
                />
              )}
            />
            <Controller
              control={form.control}
              name="phone"
              render={({ field, fieldState }) => (
                <AppTextInput
                  ref={field.ref}
                  label={t("common.phoneNumber")}
                  type="phone"
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                  error={
                    fieldState.error?.message
                      ? t(fieldState.error.message)
                      : undefined
                  }
                  placeholder={t("common.phoneNumber")}
                  rightAccessory={
                    <LockKeyhole color={colors.muted} size={15} />
                  }
                  style={{ paddingRight: 40 }}
                />
              )}
            />
            <Controller
              control={form.control}
              name="email"
              render={({ field, fieldState }) => (
                <AppTextInput
                  ref={field.ref}
                  label={t("account.profileEmail")}
                  type="email"
                  value={field.value}
                  onChangeText={field.onChange}
                  onBlur={field.onBlur}
                  error={
                    fieldState.error?.message
                      ? t(fieldState.error.message)
                      : undefined
                  }
                  placeholder={t("auth.enterYourEmailAddress2")}
                />
              )}
            />
            <ProfileBirthDateField model={model} />
            <View className="gap-2">
              <Text className="font-vietnam text-label-md text-ink">
                {t("account.profileGender")}
              </Text>
              <View accessibilityRole="radiogroup" className="flex-row gap-2">
                {genders.map((option) => {
                  const selected = gender === option.value;
                  return (
                    <Pressable
                      key={option.value}
                      accessibilityRole="radio"
                      accessibilityState={{ checked: selected }}
                      onPress={() =>
                        form.setValue("gender", option.value, {
                          shouldDirty: true,
                          shouldValidate: true,
                        })
                      }
                      className={`min-h-12 min-w-16 flex-1 items-center justify-center rounded-full border ${selected ? "border-primary bg-primary-container" : "border-border bg-surface"}`}
                    >
                      <Text
                        numberOfLines={1}
                        className={`shrink-0 font-vietnam text-label-md ${selected ? "text-primary" : "text-ink"}`}
                      >
                        {t(option.label)}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </View>
        </BottomSheetScrollView>
        <SheetFooter className="flex-row gap-2">
          <PrimaryBtn
            title={t("common.cancel")}
            variant="secondary"
            className="flex-1"
            onPress={onClose}
          />
          <PrimaryBtn
            title={t("account.profileSaveChanges")}
            loading={avatarUpload.isPending}
            leadingIcon={<UserRound color={colors.onPrimary} size={17} />}
            className="flex-1"
            onPress={() => {
              void form.handleSubmit(submitProfile, () =>
                Toast.show({
                  type: "error",
                  text1: t("account.profileValidationTitle"),
                }),
              )();
            }}
          />
        </SheetFooter>
      </AppSheet>
      <ConfirmModal
        visible={cameraSettingsVisible}
        title={t("account.profileCameraPermissionDenied")}
        message={t("permissions.cameraSettingsDescription")}
        cancelLabel={t("common.cancel")}
        confirmLabel={t("cart.openAppSettings")}
        onClose={() => setCameraSettingsVisible(false)}
        onConfirm={() => Linking.openSettings()}
      />
    </>
  );
}
