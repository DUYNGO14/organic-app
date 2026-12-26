import { getSellerErrorMessage as getErrorMessage } from "@/features/seller/shared/utils/seller-errors";
import type { SellerApplication } from "@/features/seller/contracts/seller-application.schema";
import { useCountdown } from "@/hooks/use-countdown";
import { getApiErrorCode } from "@/lib/api-error";
import { useState } from "react";
import { useController, type UseFormReturn } from "react-hook-form";
import type { SellerContactOtp } from "@/features/seller/registration/schemas/seller-contact-otp.schema";
import type { SellerRegistrationValues } from "@/features/seller/registration/schemas/seller-registration.schema";
import { useSendSellerContactOtp, useVerifySellerContactOtp } from "@/features/seller/registration/hooks/use-seller-contact-otp";

export function useSellerContactVerification(form: UseFormReturn<SellerRegistrationValues>, savedContact?: SellerApplication["contactInfo"]) {
  const { control, trigger, getValues, getFieldState, setFocus, setError, resetField, clearErrors } = form;
  const { field: otherContactField } = useController({ control, name: "useOtherContact" });
  const { field: alternateEmailField, fieldState: alternateEmailFieldState } = useController({ control, name: "alternateEmail" });
  const sendContactOtp = useSendSellerContactOtp();
  const verifyContactOtpMutation = useVerifySellerContactOtp();
  const [contactOtp, setContactOtp] = useState<{ email: string; challenge: SellerContactOtp } | null>(null);
  const [verifiedContactEmail, setVerifiedContactEmail] = useState<string | null>(null);
  const [proof, setProof] = useState<{ email: string; verificationToken: string; expiresAt: string } | null>(null);
  const { isExpired: proofExpired } = useCountdown(proof ? Date.parse(proof.expiresAt) : null);
  const currentContactEmail = alternateEmailField.value.trim();
  const currentChallenge = contactOtp?.email === currentContactEmail ? contactOtp.challenge : null;
  const contactEmailVerified = Boolean(currentContactEmail && ((verifiedContactEmail === currentContactEmail && proof && !proofExpired) || (savedContact?.emailVerifiedAt && savedContact.email === currentContactEmail)));
  const otpExpiry = currentChallenge
    ? Math.min(Date.parse(currentChallenge.expiresAt), Date.parse(currentChallenge.codeExpiresAt))
    : null;
  const { isExpired: otpExpired } = useCountdown(otpExpiry);
  const { remainingSeconds: resendIn } = useCountdown(currentChallenge ? Date.parse(currentChallenge.resendAt) : null);

  function changeContactMode(other: boolean) {
    if (otherContactField.value === other) return;
    otherContactField.onChange(other);
    otherContactField.onBlur();
    resetField("contactPhone");
    resetField("alternateEmail");
    resetField("otpCode");
    setContactOtp(null);
    setVerifiedContactEmail(null);
    setProof(null);
    clearErrors(["contactPhone", "alternateEmail", "otpCode"]);
  }

  function changeEmail(value: string) {
    alternateEmailField.onChange(value);
    setContactOtp(null);
    setVerifiedContactEmail(null);
    setProof(null);
    resetField("otpCode");
  }

  async function requestContactOtp() {
    if (sendContactOtp.isPending || verifyContactOtpMutation.isPending || contactEmailVerified || (resendIn !== null && resendIn > 0)) return;
    if (!(await trigger("alternateEmail"))) { setFocus("alternateEmail"); return; }
    const email = getValues("alternateEmail").trim();
    const previousChallenge = contactOtp?.email === email ? contactOtp : null;
    setContactOtp(null);
    setVerifiedContactEmail(null);
    setProof(null);
    resetField("otpCode");
    try {
      const challenge = await sendContactOtp.mutateAsync(email);
      if (getValues("useOtherContact") && getValues("alternateEmail").trim() === email) {
        setContactOtp({ email, challenge });
      }
    } catch (error) {
      if (getValues("useOtherContact") && getValues("alternateEmail").trim() === email) {
        if (getApiErrorCode(error) === "RATE_LIMITED" && previousChallenge) setContactOtp(previousChallenge);
        setError("alternateEmail", { type: "server", message: getErrorMessage(error, "Không thể gửi mã xác minh. Vui lòng thử lại.") });
      }
    }
  }

  async function verifyContactOtp() {
    if (sendContactOtp.isPending || verifyContactOtpMutation.isPending) return;
    if (!(await trigger(["alternateEmail", "otpCode"]))) {
      if (getFieldState("alternateEmail").invalid) setFocus("alternateEmail");
      else setFocus("otpCode");
      return;
    }
    const email = getValues("alternateEmail").trim();
    if (!currentChallenge || contactOtp?.email !== email) {
      setError("otpCode", { type: "manual", message: "Vui lòng gửi mã xác minh trước" });
      setFocus("otpCode");
      return;
    }
    if (otpExpired || (otpExpiry !== null && Date.now() >= otpExpiry)) {
      setError("otpCode", { type: "manual", message: "Mã đã hết hạn. Vui lòng gửi lại mã mới" });
      return;
    }
    try {
      const result = await verifyContactOtpMutation.mutateAsync({ requestId: currentChallenge.requestId, code: getValues("otpCode") });
      if (getValues("useOtherContact") && getValues("alternateEmail").trim() === email) {
        if (result.email.trim().toLowerCase() !== email.toLowerCase()) throw new Error("Email xác minh không khớp.");
        setProof(result);
        setVerifiedContactEmail(email);
        clearErrors("otpCode");
      }
    } catch (error) {
      if (getValues("useOtherContact") && getValues("alternateEmail").trim() === email) {
        setError("otpCode", { type: "server", message: getErrorMessage(error, "Mã xác minh không đúng hoặc đã hết hạn.") });
      }
    }
  }

  return {
    alternateEmailField,
    alternateEmailFieldState,
    contactEmailVerified,
    verificationToken: contactEmailVerified && proof?.email.toLowerCase() === currentContactEmail.toLowerCase() ? proof.verificationToken : undefined,
    currentChallenge,
    otpExpired,
    resendIn,
    sendContactOtp,
    verifyContactOtpMutation,
    changeContactMode,
    changeEmail,
    requestContactOtp,
    verifyContactOtp,
  };
}
