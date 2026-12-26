import { DateTimeInput } from "@/components/forms";
import type { useProfileEdit } from "@/features/account/profile/hooks/use-profile-edit";
import { formatBirthDate } from "@/features/account/profile/utils/profile-form-options";
import { latestAdultBirthDate,parseBirthDate } from "@/utils/age-validation";
import { Controller } from "react-hook-form";
export function ProfileBirthDateField({ model }: { model: ReturnType<typeof useProfileEdit> }) {
  const { form, t, i18n } = model;
  return (<Controller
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
  />);
}
