import { OTPInput, PrimaryBtn } from "@/components/common";
import { acceptLegalDocuments } from "@/features/legal/api/legal.service";
import { useCountdown } from "@/hooks/use-countdown";
import { getApiErrorCode } from "@/lib/api-error";
import { Link, Redirect, router, useFocusEffect } from "expo-router";
import { usePostHog } from "posthog-react-native";
import { useCallback, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, Text, View } from "react-native";
import Toast from "react-native-toast-message";
import { getAuthErrorMessage } from "../auth-errors";
import {
  AuthScreenLayout,
  AuthSubmitButton,
} from "../components/AuthScreenLayout";
import { useEmailVerification } from "../hooks/email-verification";
import { useSendEmailOtp, useVerifyEmailOtp } from "../hooks/use-email-auth";
import { otpCodeSchema } from "../schemas/auth.schema";

export function VerifyEmailScreen() {
  const { t } = useTranslation();
  const posthog = usePostHog();
  const { challenge, setChallenge, setLoginEmail } = useEmailVerification();
  const sendOtp = useSendEmailOtp();
  const verifyOtp = useVerifyEmailOtp();
  const [code, setCode] = useState("");
  const [focusKey, setFocusKey] = useState(0);
  const [error, setError] = useState<string>();
  const [savingTerms, setSavingTerms] = useState(false);
  const activeRequest = useRef(false);
  const routeVersion = useRef(0);
  useFocusEffect(
    useCallback(() => {
      setFocusKey((value) => value + 1);
      return () => {
        routeVersion.current++;
      };
    }, []),
  );
  const otp = challenge?.otp;
  const expiresAt = otp
    ? Math.min(Date.parse(otp.expiresAt), Date.parse(otp.codeExpiresAt))
    : null;
  const { isExpired, remainingSeconds } = useCountdown(expiresAt);
  const { remainingSeconds: resendIn } = useCountdown(
    otp ? Date.parse(otp.resendAt) : null,
  );

  if (!challenge) return <Redirect href="/(auth)/login" />;

  const email = challenge.email;
  const timeLeft =
    remainingSeconds !== null && remainingSeconds > 0
      ? `${String(Math.floor(remainingSeconds / 60)).padStart(2, "0")}:${String(remainingSeconds % 60).padStart(2, "0")}`
      : null;
  const busy = sendOtp.isPending || verifyOtp.isPending || savingTerms;
  const canVerify =
    Boolean(otp) && !isExpired && otpCodeSchema.safeParse(code).success;

  async function verify() {
    if (
      activeRequest.current ||
      !otp ||
      !canVerify ||
      expiresAt === null ||
      Date.now() >= expiresAt
    )
      return;
    activeRequest.current = true;
    const version = routeVersion.current;
    setError(undefined);
    try {
      await verifyOtp.mutateAsync({ requestId: otp.requestId, code });
      posthog?.capture("email_verified");
      if (version !== routeVersion.current) return;
      setSavingTerms(true);
      const savedTerms = await acceptLegalDocuments(
        email,
        ["terms", "privacy"],
        "register",
      ).then(
        () => true,
        () => false,
      );
      if (version !== routeVersion.current) return;
      Toast.show({
        type: "success",
        text1: t("auth.emailVerified"),
        text2: savedTerms
          ? undefined
          : t("auth.youCanAcknowledgeTheTermsAgain"),
      });
      setLoginEmail(email);
      router.dismissTo("/(auth)/login");
      setChallenge(null);
    } catch (cause) {
      if (version === routeVersion.current) {
        setError(
          getAuthErrorMessage(cause, t("auth.couldNotVerifyTheCodePlease")),
        );
      }
    } finally {
      setSavingTerms(false);
      activeRequest.current = false;
    }
  }

  async function resend() {
    if (activeRequest.current || (otp && Date.now() < Date.parse(otp.resendAt)))
      return;
    activeRequest.current = true;
    const version = routeVersion.current;
    setError(undefined);
    setChallenge({ email, otp });
    try {
      const next = await sendOtp.mutateAsync(email);
      if (version !== routeVersion.current) return;
      setChallenge({ email, otp: next });
      setCode("");
      Toast.show({ type: "info", text1: t("auth.checkYourEmailForTheNew") });
    } catch (cause) {
      if (version !== routeVersion.current) return;
      const message = getAuthErrorMessage(
        cause,
        t("auth.couldNotResendTheCodePlease"),
      );
      // A completed resend can rotate the code even if delivery or the response fails.
      const previous =
        getApiErrorCode(cause) === "RATE_LIMITED" ? otp : undefined;
      setChallenge({ email, otp: previous, sendError: message });
    } finally {
      activeRequest.current = false;
    }
  }

  return (
    <AuthScreenLayout
      title={t("auth.verifyEmail")}
      subtitle={t("auth.enterThe6DigitCodeFrom")}
    >
      <View className="gap-4">
        <View className="rounded-lg border border-card-border bg-surface-soft px-4 py-3">
          <Text className="font-vietnam text-label-md text-ink">{email}</Text>
        </View>
        {challenge.sendError ? (
          <Text
            accessibilityRole="alert"
            className="font-vietnam text-body-sm text-danger"
          >
            {challenge.sendError}
          </Text>
        ) : null}
        <OTPInput
          key={focusKey}
          label={t("auth.6DigitVerificationCode")}
          variant="inset"
          required
          autoFocus={Boolean(otp) && !isExpired}
          disabled={busy || !otp || isExpired}
          error={error}
          value={code}
          onChangeText={(value) => {
            setCode(value);
            setError(undefined);
          }}
        />
        {isExpired ? (
          <Text
            accessibilityLiveRegion="polite"
            className="font-vietnam text-body-sm text-danger"
          >
            {t("auth.theCodeHasExpiredRequestA")}
          </Text>
        ) : timeLeft ? (
          <Text
            className="font-vietnam text-body-sm text-muted"
            style={{ fontVariant: ["tabular-nums"] }}
          >
            {t("auth.otpExpiresIn", { time: timeLeft })}
          </Text>
        ) : null}
        <AuthSubmitButton
          title={t("auth.verifyEmail")}
          disabled={busy || !canVerify}
          loading={verifyOtp.isPending || savingTerms}
          onPress={() => void verify()}
        />
        <PrimaryBtn
          title={
            resendIn
              ? t("auth.resendInSeconds", { count: resendIn })
              : t("auth.resendCode")
          }
          variant="ghost"
          fullWidth
          disabled={busy || !!resendIn}
          loading={sendOtp.isPending}
          onPress={() => void resend()}
        />
      </View>
      <Link href="/(auth)/register" dismissTo asChild>
        <Pressable
          className="min-h-12 items-center justify-center"
          disabled={busy}
        >
          <Text className="font-vietnam text-label-md text-primary">
            {t("auth.changeEmail")}
          </Text>
        </Pressable>
      </Link>
    </AuthScreenLayout>
  );
}
