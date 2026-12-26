import { useTranslation } from "react-i18next";
import { localizeContent } from "@/localization/content";
/* eslint-disable react-hooks/refs -- RHF field.ref is a callback ref passed to AppTextInput. */
import { AppTextInput, ControlledTextInput } from "@/components/forms";
import { useAppColors } from "@/hooks/use-app-colors";
import { Check } from "lucide-react-native";
import { type Control } from "react-hook-form";
import { Pressable, Text, View, type LayoutChangeEvent } from "react-native";
import type { SellerRegistrationValues } from "@/features/seller/registration/schemas/seller-registration.schema";
import type { useSellerContactVerification } from "@/features/seller/registration/hooks/use-seller-contact-verification";

type Props = {
  control: Control<SellerRegistrationValues>;
  useOtherContact: boolean;
  accountPhone: string;
  accountEmail: string;
  onSectionPosition: (y: number) => void;
  onFieldPosition: (key: "contactPhone" | "alternateEmail" | "otpCode", y: number) => void;
  contact: ReturnType<typeof useSellerContactVerification>;
};

function maskEmail(email: string) {
  const [local, domain] = email.split("@");
  if (!local || !domain) return email;
  return `${local.slice(0, 2)}${"*".repeat(Math.max(2, local.length - 3))}${local.length > 2 ? local.slice(-1) : ""}@${domain}`;
}

export function SellerContactStep({ control, useOtherContact, accountPhone, accountEmail, onSectionPosition, onFieldPosition, contact }: Props) {
  useTranslation();
  const colors = useAppColors();
  const locate = (key: "contactPhone" | "alternateEmail" | "otpCode") => (event: LayoutChangeEvent) => onFieldPosition(key, event.nativeEvent.layout.y);
  const otpBusy = contact.sendContactOtp.isPending || contact.verifyContactOtpMutation.isPending;

  return <View onLayout={(event) => onSectionPosition(event.nativeEvent.layout.y)}>
    <Text className="mb-3 font-vietnam text-label-lg text-ink">{localizeContent("uiText.phoneNumber", "Số điện thoại")}</Text>
    <View accessibilityRole="radiogroup" className="mb-3 flex-row flex-wrap gap-x-5 gap-y-2">
      {[
        { label: localizeContent("uiText.useTheInformationBelow", "Sử dụng thông tin bên dưới"), other: false },
        { label: localizeContent("uiText.useDifferentContactInformation", "Sử dụng thông tin khác"), other: true },
      ].map(({ label, other }) => <Pressable
        key={label}
        accessibilityRole="radio"
        accessibilityLabel={label}
        accessibilityState={{ checked: useOtherContact === other }}
        onPress={() => contact.changeContactMode(other)}
        className="min-h-10 flex-row items-center gap-2"
      >
        <View className={`h-4 w-4 items-center justify-center rounded-full border ${useOtherContact === other ? "border-primary" : "border-border-strong"}`}>
          {useOtherContact === other ? <View className="h-2 w-2 rounded-full bg-primary" /> : null}
        </View>
        <Text className="font-vietnam text-body-sm text-ink">{label}</Text>
      </Pressable>)}
    </View>
    <View onLayout={locate("contactPhone")}>
      {useOtherContact || !accountPhone ? (
        <ControlledTextInput control={control} name="contactPhone" type="phone" placeholder={localizeContent("uiText.enterContactPhoneNumber", "Nhập số điện thoại liên hệ")} accessibilityLabel={localizeContent("uiText.contactPhoneNumber", "Số điện thoại liên hệ")} />
      ) : (
        <AppTextInput type="phone" value={accountPhone} accessibilityLabel={localizeContent("uiText.accountPhoneNumber", "Số điện thoại tài khoản")} disabled />
      )}
    </View>
    <View className="mt-5" onLayout={locate("alternateEmail")}>
      {useOtherContact ? (
        <AppTextInput
          ref={contact.alternateEmailField.ref}
          label={localizeContent("uiText.emailAddress", "Địa chỉ email")}
          type="email"
          value={contact.alternateEmailField.value}
          onChangeText={contact.changeEmail}
          onBlur={contact.alternateEmailField.onBlur}
          error={contact.alternateEmailFieldState.error?.message}
          placeholder={localizeContent("uiText.enterYourEmailAddress", "Nhập địa chỉ email của bạn")}
          style={contact.contactEmailVerified ? { paddingRight: 44 } : undefined}
          rightAccessory={contact.contactEmailVerified ? (
            <Check color={colors.primary} size={20} accessibilityLabel={localizeContent("uiText.emailVerified3", "Email đã xác minh")} />
          ) : (
            <Pressable accessibilityRole="button" accessibilityLabel={localizeContent("uiText.sendVerificationCode", "Gửi mã xác minh")} disabled={otpBusy || contact.contactEmailVerified || (contact.resendIn !== null && contact.resendIn > 0)} onPress={() => void contact.requestContactOtp()} className="min-h-10 justify-center px-2 disabled:opacity-50">
              <Text className="font-vietnam text-label-md text-primary">{contact.sendContactOtp.isPending ? localizeContent("uiText.sending", "Đang gửi") : localizeContent("uiText.sendCode", "Gửi mã")}</Text>
            </Pressable>
          )}
        />
      ) : <AppTextInput label={localizeContent("uiText.emailAddress", "Địa chỉ email")} type="email" value={maskEmail(accountEmail)} placeholder={localizeContent("uiText.noEmailProvided", "Chưa có email")} disabled />}
      {useOtherContact && contact.contactEmailVerified ? <View accessibilityLiveRegion="polite" className="mt-3 flex-row items-center gap-2">
        <Check color={colors.primary} size={16} />
        <Text className="font-vietnam text-body-sm text-primary">{localizeContent("uiText.emailVerified", "Email đã được xác minh.")}</Text>
      </View> : null}
    </View>
    {useOtherContact && !contact.contactEmailVerified ? (
      <View className="mt-4" onLayout={locate("otpCode")}>
        <ControlledTextInput
          control={control}
          name="otpCode"
          type="number"
          keyboardType="number-pad"
          maxLength={6}
          placeholder={localizeContent("uiText.enterVerificationCode", "Nhập mã xác minh")}
          accessibilityLabel={localizeContent("uiText.emailVerificationCode", "Mã xác minh email")}
          rightAccessory={<Pressable accessibilityRole="button" accessibilityLabel={localizeContent("uiText.verifyEmailCode", "Xác minh mã email")} disabled={otpBusy || contact.contactEmailVerified} onPress={() => void contact.verifyContactOtp()} className="min-h-10 justify-center px-2 disabled:opacity-50">
            <Text className="font-vietnam text-label-md text-primary">{contact.verifyContactOtpMutation.isPending ? localizeContent("uiText.processing", "Đang xử lý") : localizeContent("uiText.verifyCode", "Xác minh mã")}</Text>
          </Pressable>}
        />
        {contact.currentChallenge ? <Text className={`mt-2 font-vietnam text-body-sm ${contact.otpExpired ? "text-danger" : "text-muted"}`}>
          {contact.otpExpired
            ? localizeContent("uiText.theCodeHasExpiredRequestANewOne", "Mã đã hết hạn. Hãy gửi lại mã mới.")
            : contact.resendIn !== null && contact.resendIn > 0
              ? `${localizeContent("uiText.codeSentYouCanResendItIn", "Đã gửi mã. Có thể gửi lại sau")} ${contact.resendIn} ${localizeContent("uiText.seconds", "giây.")}`
              : localizeContent("uiText.aCodeWasSentToYourEmailCheckYourInboxAndEnterIt", "Đã gửi mã tới email. Kiểm tra hộp thư và nhập mã xác minh.")}
        </Text> : null}
      </View>
    ) : accountEmail ? <Text className="mt-3 font-vietnam text-body-sm text-primary">{localizeContent("uiText.emailVerified2", "Email đã được xác thực.")}</Text> : null}
  </View>;
}
