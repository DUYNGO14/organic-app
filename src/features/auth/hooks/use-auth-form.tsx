import { useEmailVerification } from "@/features/auth/hooks/email-verification";
import { useLogin } from "@/features/auth/hooks/use-auth-session";
import { useRegister, useSendEmailOtp } from "@/features/auth/hooks/use-email-auth";
import { AuthCredentials, AuthFields, loginResolver, registerResolver } from "@/features/auth/schemas/auth-form-resolvers";
import { getAuthErrorMessage } from "@/features/auth/utils/auth-errors";
import { getApiErrorCode } from "@/lib/api-error";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";
export function useAuthForm({ mode }: { mode: "login" | "register" }) {
  const { t } = useTranslation();
  const isRegister = mode === "register";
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
      defaultValues: { name: "", email: "", password: "", confirmation: "" },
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
      if(!isRegister) {
        reset(undefined, { keepValues: true, keepFieldsRef: true });
        if(loginEmail) {
          setValue("email", loginEmail);
          setValue("password", "");
          setLoginEmail("");
        }
      }
    }, [isRegister, loginEmail, reset, setLoginEmail, setValue]),
  );
  async function beginVerification(email: string) {
    if(challenge?.email === email && challenge.otp &&
      Date.now() < Math.min(Date.parse(challenge.otp.expiresAt), Date.parse(challenge.otp.codeExpiresAt))) {
      router.push("/(auth)/verify-otp");
      return;
    }
    try {
      const otp = await sendOtp.mutateAsync(email);
      if(mounted.current) setChallenge({ email, otp });
    } catch(error) {
      if(mounted.current) {
        setChallenge({
          email,
          otp: challenge?.email === email ? challenge.otp : undefined,
          sendError: getAuthErrorMessage(error, t("auth.couldNotSendTheRequestPlease")),
        });
      }
    }
    if(mounted.current) router.push("/(auth)/verify-otp");
  }
  async function submitCredentials(credentials: AuthCredentials) {
    if(activeAction.current || ("name" in credentials && !acceptedTerms)) return;
    clearErrors("root.server");
    setResumeEmail(undefined);
    activeAction.current = true;
    const registering = "name" in credentials;
    try {
      if(registering) {
        await registration.mutateAsync(credentials);
        registration.reset();
        if(mounted.current) await beginVerification(credentials.email);
      } else {
        await login.mutateAsync(credentials);
      }
    } catch(error) {
      if(mounted.current) {
        if(registering && getApiErrorCode(error) === "REGISTRATION_CONFLICT") {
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
    if(!resumeEmail || !acceptedTerms || activeAction.current) return;
    activeAction.current = true;
    try {
      await beginVerification(resumeEmail);
    } finally {
      activeAction.current = false;
    }
  }
  return { mode, t, isRegister, login, registration, sendOtp, challenge, loginEmail, setLoginEmail, setChallenge, acceptedTerms, setAcceptedTerms, resumeEmail, setResumeEmail, activeAction, mounted, control, handleSubmit, formState, setError, clearErrors, setValue, reset, password, busy, beginVerification, submitCredentials, submit, resumeVerification };
}
