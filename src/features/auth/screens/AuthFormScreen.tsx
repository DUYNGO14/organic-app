import { useTranslation } from "react-i18next";
import { Checkbox, Input } from "@/components/common";
import { createAuthFormResolver } from "@/features/auth/schemas/auth-form-resolver";
import { getAuthErrorMessage } from "@/features/auth/auth-errors";
import { loginSchema, registerSchema, type LoginInput, type RegisterInput } from "@/features/auth/schemas/auth.schema";
import { useLogin } from "@/features/auth/hooks/use-auth-session";
import { useRegister, useSendEmailOtp } from "@/features/auth/hooks/use-email-auth";
import { useEmailVerification } from "@/features/auth/hooks/email-verification";
import { cancelSignIn } from "@/features/auth/store/member-access";
import { isStrongPassword } from "@/features/auth/schemas/password-strength";
import { getApiErrorCode } from "@/lib/api-error";
import { Link, router, useFocusEffect } from "expo-router";
import { usePostHog } from "posthog-react-native";
import { useCallback, useEffect, useRef, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { Pressable, Text, View } from "react-native";
import Toast from "react-native-toast-message";
import { AuthEmailInput } from "../components/AuthEmailInput";
import { AuthPasswordInput } from "../components/AuthPasswordInput";
import { AuthScreenLayout, AuthSubmitButton } from "../components/AuthScreenLayout";
import { SocialLoginButtons } from "../components/SocialLoginButtons";

type AuthCredentials = LoginInput | RegisterInput;
type AuthFields = RegisterInput;
const loginResolver = createAuthFormResolver<AuthFields, AuthCredentials>(loginSchema);
const registerResolver = createAuthFormResolver<AuthFields, AuthCredentials>(registerSchema);

export function AuthFormScreen({ mode }: { mode: "login" | "register" }) {
  const { t } = useTranslation();
  const isRegister = mode === "register";
  const posthog = usePostHog();
  const login = useLogin();
  const registration = useRegister();
  const sendOtp = useSendEmailOtp();
  const { challenge, loginEmail, setLoginEmail, setChallenge } = useEmailVerification();
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [resumeEmail, setResumeEmail] = useState<string>();
  const activeAction = useRef(false);
  const mounted = useRef(false);
  const { control, handleSubmit, formState, setError, clearErrors, setValue, reset } =
    useForm<AuthFields, unknown, AuthCredentials>({
      defaultValues: { name: "", email: "", password: "" },
      resolver: isRegister ? registerResolver : loginResolver,
    });
  const password = useWatch({ control, name: "password", disabled: !isRegister });
  const busy = formState.isSubmitting || login.isPending || registration.isPending || sendOtp.isPending;

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (!isRegister) {
        reset(undefined, { keepValues: true, keepFieldsRef: true });
        if (loginEmail) {
          setValue("email", loginEmail);
          setValue("password", "");
          setLoginEmail("");
        }
      }
    }, [isRegister, loginEmail, reset, setLoginEmail, setValue]),
  );

  async function beginVerification(email: string) {
    if (challenge?.email === email && challenge.otp &&
        Date.now() < Math.min(Date.parse(challenge.otp.expiresAt), Date.parse(challenge.otp.codeExpiresAt))) {
      router.push("/(auth)/verify-otp");
      return;
    }
    try {
      const otp = await sendOtp.mutateAsync(email);
      if (mounted.current) setChallenge({ email, otp });
    } catch (error) {
      if (mounted.current) {
        setChallenge({
          email,
          otp: challenge?.email === email ? challenge.otp : undefined,
          sendError: getAuthErrorMessage(error, t("auth.couldNotSendTheRequestPlease")),
        });
      }
    }
    if (mounted.current) router.push("/(auth)/verify-otp");
  }

  async function submitCredentials(credentials: AuthCredentials) {
    if (activeAction.current || ("name" in credentials && !acceptedTerms)) return;
    clearErrors("root.server");
    setResumeEmail(undefined);
    activeAction.current = true;
    const registering = "name" in credentials;
    try {
      if (registering) {
        await registration.mutateAsync(credentials);
        registration.reset();
        posthog?.capture("user_registered");
        if (mounted.current) await beginVerification(credentials.email);
      } else {
        await login.mutateAsync(credentials);
        posthog?.capture("user_logged_in");
      }
    } catch (error) {
      if (mounted.current) {
        if (registering && getApiErrorCode(error) === "REGISTRATION_CONFLICT") {
          setResumeEmail(credentials.email);
        }
        const fallback = t(registering ? "auth.couldNotSignUpPleaseTry" : "auth.couldNotSignInPleaseTry");
        setError("root.server", { message: getAuthErrorMessage(error, fallback) });
      }
    } finally {
      activeAction.current = false;
      registration.reset();
      login.reset();
    }
  }

  function submit() {
    void handleSubmit(submitCredentials)();
  }

  async function resumeVerification() {
    if (!resumeEmail || !acceptedTerms || activeAction.current) return;
    activeAction.current = true;
    try {
      await beginVerification(resumeEmail);
    } finally {
      activeAction.current = false;
    }
  }

  return (
    <AuthScreenLayout
      title={isRegister ? t("auth.createAnAccount") : t("auth.signIn")}
      onCancel={!isRegister && !busy ? cancelSignIn : undefined}
      subtitle={
        isRegister
          ? t("auth.enterYourInformationToReceiveA")
          : t("auth.welcomeToAdigo")
      }
    >
      <View className="gap-4">
        {isRegister ? (
          <Controller
            control={control}
            name="name"
            render={({ field, fieldState }) => (
              <Input
                label={t("auth.fullName")}
                required
                autoCapitalize="words"
                autoComplete="name"
                editable={!busy}
                error={fieldState.error?.message ? t(fieldState.error.message) : undefined}
                onBlur={field.onBlur}
                onChangeText={field.onChange}
                placeholder={t("auth.enterYourFullName2")}
                value={field.value}
              />
            )}
          />
        ) : null}
        <Controller
          control={control}
          name="email"
          render={({ field, fieldState }) => (
            <AuthEmailInput
              editable={!busy}
              error={fieldState.error?.message ? t(fieldState.error.message) : undefined}
              onBlur={field.onBlur}
              onChangeText={(value) => {
                setResumeEmail(undefined);
                field.onChange(value);
              }}
              value={field.value}
            />
          )}
        />
        <Controller
          control={control}
          name="password"
          render={({ field, fieldState }) => (
            <AuthPasswordInput
              newPassword={isRegister}
              editable={!busy}
              error={fieldState.error?.message ? t(fieldState.error.message) : undefined}
              onBlur={field.onBlur}
              onChangeText={field.onChange}
              onSubmitEditing={submit}
              returnKeyType={isRegister ? "done" : "go"}
              value={field.value}
            />
          )}
        />
        {isRegister ? (
          <View>
            <Checkbox
              checked={acceptedTerms}
              description={t("auth.iHaveReadAndAgreeTo")}
              disabled={busy}
              label={t("auth.acceptTheTerms")}
              onCheckedChange={setAcceptedTerms}
            />
            <View className="flex-row flex-wrap gap-x-4 pl-8">
              <Link href="/legal/terms" asChild>
                <Pressable className="min-h-12 justify-center" disabled={busy}>
                  <Text className="font-vietnam text-body-sm text-primary">
                    {t("auth.termsOfUse")}</Text>
                </Pressable>
              </Link>
              <Link href="/legal/privacy" asChild>
                <Pressable className="min-h-12 justify-center" disabled={busy}>
                  <Text className="font-vietnam text-body-sm text-primary">
                    {t("auth.privacyPolicy")}</Text>
                </Pressable>
              </Link>
            </View>
          </View>
        ) : (
          <Link href="/(auth)/forgot-password" asChild>
            <Pressable className="-mt-2 min-h-12 justify-center self-end" disabled={busy}>
              <Text className="font-vietnam text-label-md text-primary">
                {t("auth.forgotYourPassword")}
              </Text>
            </Pressable>
          </Link>
        )}
        {formState.errors.root?.server?.message ? (
          <Text
            accessibilityRole="alert"
            className="font-vietnam text-body-sm text-danger"
          >
            {formState.errors.root.server.message}
          </Text>
        ) : null}
        {resumeEmail ? (
          <Pressable
            accessibilityRole="button"
            className="min-h-12 justify-center"
            disabled={busy || !acceptedTerms}
            onPress={() => void resumeVerification()}
          >
            <Text className="font-vietnam text-label-md text-primary">{t("auth.resumeVerification")}</Text>
          </Pressable>
        ) : null}
        <AuthSubmitButton
          disabled={busy || (isRegister && (!acceptedTerms || !isStrongPassword(password)))}
          loading={busy}
          onPress={submit}
          title={isRegister ? t("auth.signUp") : t("auth.signIn")}
        />
      </View>

      <SocialLoginButtons
        disabled={busy}
        pending={null}
        onSelect={() => Toast.show({ type: "info", text1: t("auth.socialLoginUnavailable") })}
      />

      <View className="flex-row flex-wrap items-center justify-center gap-x-2">
        <Text className="font-vietnam text-body-md text-muted">
          {isRegister ? t("auth.alreadyHaveAnAccount") : t("auth.newToAdigo")}
        </Text>
        <Link
          href={isRegister ? "/(auth)/login" : "/(auth)/register"}
          dismissTo={isRegister}
          asChild
        >
          <Pressable className="min-h-12 justify-center" disabled={busy}>
            <Text className="font-vietnam text-label-lg text-primary">
              {isRegister ? t("auth.signIn") : t("auth.signUp")}
            </Text>
          </Pressable>
        </Link>
      </View>
    </AuthScreenLayout>
  );
}
