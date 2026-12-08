import { AppSheet, SheetFooter } from "@/components/common/BottomSheet";
import { PrimaryBtn } from "@/components/common/Button";
import { Input } from "@/components/common/Input";
import { useAuthStore } from "@/features/auth";
import { useAvatarUpload } from "@/features/account/hooks/use-avatar-upload";
import { useAppColors } from "@/hooks/use-app-colors";
import { getErrorMessage } from "@/lib/api-error";
import type { AuthSession } from "@/types/user";
import { zodResolver } from "@hookform/resolvers/zod";
import { BottomSheetScrollView } from "@gorhom/bottom-sheet";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { CalendarDays, Camera, ChevronRight, ImagePlus, LockKeyhole, UserRound } from "lucide-react-native";
import { isAxiosError } from "axios";
import { Controller, useForm, useWatch } from "react-hook-form";
import { useState } from "react";
import { Modal, Platform, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import { useTranslation } from "react-i18next";
import { profileFormSchema, type ProfileFormValues } from "../schemas/profile.schema";
import { getUserAvatarUri, PROFILE_AVATAR } from "../api/fixtures/profile.data";

const genders = [
  { value: "Nữ", label: "account.profileGenderFemale" },
  { value: "Nam", label: "account.profileGenderMale" },
  { value: "Khác", label: "account.profileGenderOther" },
] as const;

const MAX_AVATAR_SIZE_BYTES = 10 * 1024 * 1024;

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

function getAvatarUploadErrorMessage(error: unknown, translate: (key: string) => string) {
  const code = getAvatarUploadErrorCode(error);
  if (code && avatarUploadErrorMessages[code]) return translate(avatarUploadErrorMessages[code]);

  const fallback = translate("account.profileUploadFallback");
  const message = getErrorMessage(error, fallback);
  return /^MEDIA_[A-Z_]+$/.test(message)
    ? fallback
    : message;
}

function parseBirthDate(value: unknown): Date | null {
  if (typeof value !== "string" || !value.trim()) return null;
  const [day, month, year] = value.split("/").map(Number);
  const date = new Date(year, month - 1, day);
  return Number.isNaN(date.getTime()) || date.getDate() !== day || date.getMonth() + 1 !== month
    ? null
    : date;
}

function formatBirthDate(date: Date) {
  return [date.getDate(), date.getMonth() + 1, date.getFullYear()]
    .map((part, index) => (index < 2 ? String(part).padStart(2, "0") : part))
    .join("/");
}

export function ProfileEditSheet({ session, onClose }: { session: AuthSession; onClose: () => void }) {
  const { t, i18n } = useTranslation();
  const colors = useAppColors();
  const { bottom } = useSafeAreaInsets();
  const setSession = useAuthStore((state) => state.setSession);
  const avatarUpload = useAvatarUpload();
  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      name: session.userData?.name ?? "",
      phone: session.phone ?? "",
      email: session.userData?.email ?? "",
      birthDate: typeof session.userData?.birthDate === "string" ? session.userData.birthDate : "",
      gender: genders.find((option) => option.value === session.userData?.gender)?.value ?? "",
    },
  });
  const birthDateValue = useWatch({ control: form.control, name: "birthDate" });
  const gender = useWatch({ control: form.control, name: "gender" });
  const [datePickerOpen, setDatePickerOpen] = useState(false);
  const [draftBirthDate, setDraftBirthDate] = useState(new Date());
  const [showPhotoOptions, setShowPhotoOptions] = useState(false);
  const [selectedAvatar, setSelectedAvatar] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [avatarUri, setAvatarUri] = useState(
    getUserAvatarUri(session.userData?.avatarUri),
  );

  function openBirthDatePicker() {
    setDraftBirthDate(parseBirthDate(birthDateValue) ?? new Date());
    setDatePickerOpen(true);
  }

  function confirmBirthDate(date: Date) {
    form.setValue("birthDate", formatBirthDate(date), {
      shouldDirty: true,
      shouldValidate: true,
    });
    setDatePickerOpen(false);
  }

  async function selectAvatar(source: "camera" | "library") {
    try {
      if (source === "camera") {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) {
          Toast.show({ type: "error", text1: t("account.profileCameraPermissionDenied") });
          return;
        }
      }

      const result = source === "camera"
        ? await ImagePicker.launchCameraAsync({ mediaTypes: ["images"], allowsEditing: true, aspect: [1, 1], quality: 0.85 })
        : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], allowsEditing: true, aspect: [1, 1], quality: 0.85 });

      if (!result.canceled && result.assets[0]?.uri) {
        const asset = result.assets[0];
        if (asset.fileSize !== undefined && asset.fileSize > MAX_AVATAR_SIZE_BYTES) {
          Toast.show({ type: "error", text1: t("account.profileUploadFileTooLarge") });
          return;
        }

        setSelectedAvatar(asset);
        setAvatarUri(asset.uri);
        setShowPhotoOptions(false);
      }
    } catch {
      Toast.show({ type: "error", text1: t("account.profilePhotoPickerFailed") });
    }
  }

  function finishSave(values: ProfileFormValues, savedAvatarUri: string | undefined) {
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
      onError: (error) => Toast.show({
        type: "error",
        text1: t("account.profileUploadFailed"),
        text2: getAvatarUploadErrorMessage(error, t),
      }),
    });
  }

  return (
    <AppSheet snapPoints={["90%"]} header={{ title: t("account.profileUpdateTitle"), actionLabel: t("account.profileEditClose") }} backdropLabel={t("common.close")} fullWindowOnIOS onDismiss={onClose}>
      <BottomSheetScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: bottom + 20 }}>
        <View className="w-full max-w-lg gap-3">
          <Pressable accessibilityRole="button" accessibilityLabel={t("account.profileChangeAvatar")} onPress={() => setShowPhotoOptions((show) => !show)} className="w-full items-center gap-1 pb-1">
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
              <View className="absolute bottom-0 right-0 h-7 w-7 items-center justify-center rounded-full border-2 border-surface bg-primary"><Camera color={colors.onPrimary} size={14} /></View>
            </View>
            <Text className="font-vietnam text-body-sm text-muted">{t("account.profileAvatarTapHint")}</Text>
          </Pressable>
          {showPhotoOptions ? <View className="gap-2 rounded-lg bg-surface-soft p-3">
            <Pressable accessibilityRole="button" onPress={() => void selectAvatar("camera")} className="min-h-12 flex-row items-center gap-3 rounded-lg bg-surface px-3"><Camera color={colors.primary} size={19} /><View className="flex-1"><Text className="font-vietnam text-label-md text-ink">{t("account.profileTakePhoto")}</Text><Text className="font-vietnam text-body-sm text-muted">{t("account.profileUseCamera")}</Text></View><ChevronRight color={colors.muted} size={18} /></Pressable>
            <Pressable accessibilityRole="button" onPress={() => void selectAvatar("library")} className="min-h-12 flex-row items-center gap-3 rounded-lg bg-surface px-3"><ImagePlus color={colors.primary} size={19} /><View className="flex-1"><Text className="font-vietnam text-label-md text-ink">{t("account.profileChooseLibrary")}</Text><Text className="font-vietnam text-body-sm text-muted">{t("account.profileChooseExistingPhoto")}</Text></View><ChevronRight color={colors.muted} size={18} /></Pressable>
          </View> : null}
          <Controller control={form.control} name="name" render={({ field, fieldState }) => <Input label={t("auth.fullName")} value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} error={fieldState.error?.message ? t(fieldState.error.message) : undefined} placeholder={t("auth.enterYourFullName2")} autoCapitalize="words" returnKeyType="next" />} />
          <View><Controller control={form.control} name="phone" render={({ field, fieldState }) => <Input label={t("common.phoneNumber")} value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} error={fieldState.error?.message ? t(fieldState.error.message) : undefined} placeholder={t("common.phoneNumber")} keyboardType="phone-pad" />} /><LockKeyhole color={colors.muted} size={15} style={{ position: "absolute", right: 12, bottom: form.formState.errors.phone ? 38 : 14 }} /></View>
          <Controller control={form.control} name="email" render={({ field, fieldState }) => <Input label={t("account.profileEmail")} value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} error={fieldState.error?.message ? t(fieldState.error.message) : undefined} placeholder={t("auth.enterYourEmailAddress2")} keyboardType="email-address" autoCapitalize="none" />} />
          <View className="gap-2">
            <Text className="font-vietnam text-label-md text-ink">{t("account.profileBirthDate")}</Text>
            <Pressable accessibilityRole="button" accessibilityLabel={t("account.profileChooseBirthDate")} onPress={openBirthDatePicker} className="min-h-12 flex-row items-center justify-between rounded border border-border-strong bg-surface px-3 active:border-primary">
              <Text className={`font-vietnam text-body-md ${birthDateValue ? "text-ink" : "text-muted"}`}>{birthDateValue || t("account.profileChooseBirthDate")}</Text>
              <CalendarDays color={colors.primary} size={18} />
            </Pressable>
            {datePickerOpen && Platform.OS === "android" ? (
              <DateTimePicker
                value={draftBirthDate}
                mode="date"
                display="spinner"
                maximumDate={new Date()}
                positiveButton={{ label: t("account.profileDatePickerDone") }}
                negativeButton={{ label: t("common.cancel") }}
                onValueChange={(_, date) => confirmBirthDate(date)}
                onDismiss={() => setDatePickerOpen(false)}
              />
            ) : null}
          </View>
          <View className="gap-2"><Text className="font-vietnam text-label-md text-ink">{t("account.profileGender")}</Text><View accessibilityRole="radiogroup" className="flex-row gap-2">
            {genders.map((option) => { const selected = gender === option.value; return <Pressable key={option.value} accessibilityRole="radio" accessibilityState={{ checked: selected }} onPress={() => form.setValue("gender", option.value, { shouldDirty: true, shouldValidate: true })} className={`min-h-12 min-w-16 flex-1 items-center justify-center rounded-full border ${selected ? "border-primary bg-primary-container" : "border-border bg-surface"}`}><Text numberOfLines={1} className={`shrink-0 font-vietnam text-label-md ${selected ? "text-primary" : "text-ink"}`}>{t(option.label)}</Text></Pressable>; })}
          </View></View>
        </View>
      </BottomSheetScrollView>
      {Platform.OS === "ios" ? (
        <Modal visible={datePickerOpen} transparent animationType="fade" onRequestClose={() => setDatePickerOpen(false)}>
          <View className="flex-1 items-center justify-center bg-photo-scrim/60 px-6">
            <View className="w-full max-w-md overflow-hidden rounded-lg bg-surface">
              <Text className="px-4 pt-5 text-center font-vietnam text-title-md text-ink">
                {t("account.profileChooseBirthDate")}
              </Text>
              <DateTimePicker
                value={draftBirthDate}
                mode="date"
                display="spinner"
                locale={i18n.resolvedLanguage === "en" ? "en-US" : "vi-VN"}
                maximumDate={new Date()}
                onValueChange={(_, date) => setDraftBirthDate(date)}
                style={{ height: 216 }}
              />
              <View className="flex-row border-t border-border">
                <Pressable accessibilityRole="button" onPress={() => setDatePickerOpen(false)} className="min-h-12 flex-1 items-center justify-center border-r border-border">
                  <Text className="font-vietnam text-label-lg text-ink">{t("common.cancel")}</Text>
                </Pressable>
                <Pressable accessibilityRole="button" onPress={() => confirmBirthDate(draftBirthDate)} className="min-h-12 flex-1 items-center justify-center">
                  <Text className="font-vietnam text-label-lg text-primary">{t("account.profileDatePickerDone")}</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </Modal>
      ) : null}
      <SheetFooter className="flex-row gap-2"><PrimaryBtn title={t("common.cancel")} variant="secondary" className="flex-1" onPress={onClose} /><PrimaryBtn title={t("account.profileSaveChanges")} loading={avatarUpload.isPending} leadingIcon={<UserRound color={colors.onPrimary} size={17} />} className="flex-1" onPress={() => { void form.handleSubmit(submitProfile, () => Toast.show({ type: "error", text1: t("account.profileValidationTitle") }))(); }} /></SheetFooter>
    </AppSheet>
  );
}
