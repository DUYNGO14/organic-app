import { AppSheet, SheetFooter } from "@/components/common/BottomSheet";
import { PrimaryBtn } from "@/components/common/Button";
import { ConfirmModal } from "@/components/common/ConfirmModal";
import { AppTextInput, DateTimeInput } from "@/components/common/FormInputs";
import { useAvatarUpload } from "@/features/account/profile/hooks/use-avatar-upload";
import { useAuthStore } from "@/features/auth";
import { useAppColors } from "@/hooks/use-app-colors";
import { getErrorMessage } from "@/lib/api-error";
import type { AuthSession } from "@/types/user";
import { BottomSheetScrollView } from "@gorhom/bottom-sheet";
import { zodResolver } from "@hookform/resolvers/zod";
import { isAxiosError } from "axios";
import { Image } from "expo-image";
import type { ImagePickerAsset } from "expo-image-picker";
import {
  Camera,
  ChevronRight,
  ImagePlus,
  LockKeyhole,
  UserRound,
} from "lucide-react-native";
import { useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
import { Linking, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import { getUserAvatarUri, PROFILE_AVATAR } from "../api/fixtures/profile.data";
import { pickAccountImage } from "../../shared/pick-account-image";
import {
  profileFormSchema,
  type ProfileFormValues,
} from "../schemas/profile.schema";
import { latestAdultBirthDate, parseBirthDate } from "../../shared/utils/age-validation";
import { validateAccountImage } from "../../shared/utils/validate-account-image";

const genders = [
  { value: "Nữ", label: "account.profileGenderFemale" },
  { value: "Nam", label: "account.profileGenderMale" },
  { value: "Khác", label: "account.profileGenderOther" },
] as const;

const avatarUploadErrorMessages: Record<string, string> = {
  MEDIA_CLIENT_UNAUTHORIZED: "account.profileUploadClientUnauthorized",
  MEDIA_UPLOAD_TOKEN_REQUIRED: "account.profileUploadTokenRequired",
  MEDIA_UPLOAD_TOKEN_INVALID: "account.profileUploadTokenInvalid",
  MEDIA_INVALID_PURPOSE: "account.profileUploadPurposeInvalid",
  MEDIA_INVALID_TYPE: "account.profileUploadTypeInvalid",
  MEDIA_FILE_TOO_LARGE: "account.profileUploadFileTooLarge",
  MEDIA_FILE_REQUIRED: "account.profileUploadFileRequired",
  MEDIA_IMAGE_TOO_LARGE: "account.profileUploadImageTooLarge",
};

function getAvatarUploadErrorCode(error: unknown) {
  if (!isAxiosError(error)) return undefined;
  const body: unknown = error.response?.data;
  if (!body || typeof body !== "object") return undefined;

  const candidates: unknown[] = [];
  if ("code" in body) candidates.push(body.code);
  if ("message" in body) candidates.push(body.message);
  if ("error" in body) {
    if (typeof body.error === "string") candidates.push(body.error);
    else if (body.error && typeof body.error === "object") {
      if ("code" in body.error) candidates.push(body.error.code);
      if ("message" in body.error) candidates.push(body.error.message);
    }
  }

  return candidates.find(
    (candidate): candidate is string =>
      typeof candidate === "string" && /^MEDIA_[A-Z_]+$/.test(candidate),
  );
}

function getAvatarUploadErrorMessage(
  error: unknown,
  translate: (key: string) => string,
) {
  const code = getAvatarUploadErrorCode(error);
  if (code && avatarUploadErrorMessages[code])
    return translate(avatarUploadErrorMessages[code]);

  const fallback = translate("account.profileUploadFallback");
  const message = getErrorMessage(error, fallback);
  return /^MEDIA_[A-Z_]+$/.test(message) ? fallback : message;
}

function formatBirthDate(date: Date) {
  return [date.getDate(), date.getMonth() + 1, date.getFullYear()]
    .map((part, index) => (index < 2 ? String(part).padStart(2, "0") : part))
    .join("/");
}

export function ProfileEditSheet({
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

  async function selectAvatar(source: "camera" | "library") {
    try {
      const result = await pickAccountImage("avatar", source);
      if (result.status === "permission-denied") {
        if (result.canAskAgain) {
          Toast.show({
            type: "error",
            text1: t("account.profileCameraPermissionDenied"),
          });
        } else {
          setCameraSettingsVisible(true);
        }
        return;
      }
      if (result.status === "selected") {
        const { asset } = result;
        const validation = validateAccountImage(asset);
        if (!validation.valid && validation.reason === "too-large") {
          Toast.show({
            type: "error",
            text1: t("account.profileUploadFileTooLarge"),
          });
          return;
        }
        if (!validation.valid && validation.reason === "invalid-type") {
          Toast.show({ type: "error", text1: t("account.profileUploadTypeInvalid") });
          return;
        }
        if (!validation.valid) {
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
  }

  function finishSave(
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
  }

  function submitProfile(values: ProfileFormValues) {
    if (!selectedAvatar) {
      finishSave(values, avatarUri);
      return;
    }

    avatarUpload.mutate(selectedAvatar, {
      onSuccess: (uploadedAvatarUri) => finishSave(values, uploadedAvatarUri),
      onError: (error) =>
        Toast.show({
          type: "error",
          text1: t("account.profileUploadFailed"),
          text2: getAvatarUploadErrorMessage(error, t),
        }),
    });
  }

  return (
    <>
      <AppSheet
        snapPoints={["90%"]}
        header={{
          title: t("account.profileUpdateTitle"),
          actionLabel: t("account.profileEditClose"),
        }}
        backdropLabel={t("common.close")}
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
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("account.profileChangeAvatar")}
              onPress={() => setShowPhotoOptions((show) => !show)}
              className="w-full items-center gap-1 pb-1"
            >
              <View className="relative h-20 w-20 items-center justify-center rounded-full border-2 border-secondary">
                <View className="h-[68px] w-[68px] overflow-hidden rounded-full bg-surface-container">
                  <Image
                    key={avatarUri}
                    source={avatarUri ? { uri: avatarUri } : PROFILE_AVATAR}
                    contentFit="cover"
                    style={[
                      { width: "100%", height: "100%" },
                      !avatarUri && { transform: [{ scale: 1.14 }] },
                    ]}
                  />
                </View>
                <View className="absolute bottom-0 right-0 h-7 w-7 items-center justify-center rounded-full border-2 border-surface bg-primary">
                  <Camera color={colors.onPrimary} size={14} />
                </View>
              </View>
              <Text className="font-vietnam text-body-sm text-muted">
                {t("account.profileAvatarTapHint")}
              </Text>
            </Pressable>
            {showPhotoOptions ? (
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
            ) : null}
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
            <Controller
              control={form.control}
              name="birthDate"
              render={({ field, fieldState }) => (
                <DateTimeInput
                  ref={field.ref}
                  label={t("account.profileBirthDate")}
                  helperText={t("account.profileBirthDateAgeHint")}
                  placeholder={t("account.profileChooseBirthDate")}
                  pickerTitle={t("account.profileChooseBirthDate")}
                  confirmLabel={t("account.profileDatePickerDone")}
                  cancelLabel={t("common.cancel")}
                  pickerLocale={
                    i18n.resolvedLanguage === "en" ? "en-US" : "vi-VN"
                  }
                  accessibilityLabel={t("account.profileChooseBirthDate")}
                  value={parseBirthDate(field.value)}
                  onChange={(date) =>
                    field.onChange(date ? formatBirthDate(date) : "")
                  }
                  onBlur={field.onBlur}
                  error={
                    fieldState.error?.message
                      ? t(fieldState.error.message)
                      : undefined
                  }
                  maximumDate={latestAdultBirthDate()}
                />
              )}
            />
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
