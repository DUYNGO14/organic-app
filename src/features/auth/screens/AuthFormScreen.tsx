import { Input, PasswordInput } from "@/components/common";
import { AuthEmailInput } from "@/features/auth/components/AuthEmailInput";
import { AuthPasswordInput } from "@/features/auth/components/AuthPasswordInput";
import { AuthScreenLayout,AuthSubmitButton } from "@/features/auth/components/AuthScreenLayout";
import { AuthTermsAgreement } from "@/features/auth/components/AuthTermsAgreement";
import { SocialLoginButtons } from "@/features/auth/components/SocialLoginButtons";
import { useAuthForm } from "@/features/auth/hooks/use-auth-form";
import { isStrongPassword } from "@/features/auth/schemas/password-strength";
import { cancelSignIn } from "@/features/auth/store/member-access";
import { Link } from "expo-router";
import { Controller } from "react-hook-form";
import { Pressable,Text,View } from "react-native";
import Toast from "react-native-toast-message";
export function AuthFormScreen({ mode }: { mode: "login" | "register" }) {
  const model = useAuthForm({ mode });
  const { isRegister, t, busy, control, setResumeEmail, submit, acceptedTerms, setAcceptedTerms, formState, resumeEmail, resumeVerification, password } = model;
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
              onSubmitEditing={isRegister ? undefined : submit}
              returnKeyType={isRegister ? "next" : "go"}
              value={field.value}
            />
          )}
        />
        {isRegister ? (
          <>
            <Controller
              control={control}
              name="confirmation"
              render={({ field, fieldState }) => (
                <PasswordInput
                  label={t("auth.confirmPassword")}
                  placeholder={t("auth.confirmPasswordPlaceholder")}
                  required
                  autoComplete="new-password"
                  autoCorrect={false}
                  editable={!busy}
                  error={fieldState.error?.message ? t(fieldState.error.message) : undefined}
                  onBlur={field.onBlur}
                  onChangeText={field.onChange}
                  onSubmitEditing={submit}
                  returnKeyType="done"
                  value={field.value}
                />
              )}
            />
            <AuthTermsAgreement
              checked={acceptedTerms}
              disabled={busy}
              onCheckedChange={setAcceptedTerms}
            />
          </>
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
