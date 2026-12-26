import { useTranslation } from "react-i18next";
import { PasswordInput } from "@/components/common";
import { createAuthFormResolver } from "@/features/auth/schemas/auth-form-resolver";
import {
  resetPasswordSchema,
  type ResetPasswordInput,
} from "@/features/auth/schemas/auth.schema";
import { isStrongPassword } from "@/features/auth/schemas/password-strength";
import { Link } from "expo-router";
import { Controller, useForm, useWatch } from "react-hook-form";
import { Pressable, Text, View } from "react-native";
import { AuthPasswordInput } from "@/features/auth/components/AuthPasswordInput";
import { AuthScreenLayout, AuthSubmitButton } from "@/features/auth/components/AuthScreenLayout";

const resolver =
  createAuthFormResolver<ResetPasswordInput>(resetPasswordSchema);

export function ResetPasswordScreen() {
  const { t } = useTranslation();
  const { control, handleSubmit, formState, setError } =
    useForm<ResetPasswordInput>({
      defaultValues: { password: "", confirmation: "" },
      resolver,
    });
  const password = useWatch({ control, name: "password" });
  const { errors, isSubmitting } = formState;

  const submit = handleSubmit(() => {
    setError("root.server", { message: t("auth.passwordRecoveryUnavailable") });
  });

  return (
    <AuthScreenLayout
      title={t("auth.resetPassword")}
      subtitle={t("auth.createANewPasswordRatedStrong")}
    >
      <View className="gap-4">
        <Controller
          control={control}
          name="password"
          rules={{ deps: "confirmation" }}
          render={({ field, fieldState }) => (
            <AuthPasswordInput
              newPassword
              label={t("auth.newPassword")}
              placeholder={t("auth.enterYourNewPassword")}
              editable={!isSubmitting}
              error={fieldState.error?.message ? t(fieldState.error.message) : undefined}
              onBlur={field.onBlur}
              onChangeText={field.onChange}
              value={field.value}
            />
          )}
        />
        <Controller
          control={control}
          name="confirmation"
          render={({ field, fieldState }) => (
            <PasswordInput
              label={t("auth.confirmNewPassword")}
              placeholder={t("auth.reEnterYourNewPassword2")}
              required
              autoComplete="new-password"
              autoCorrect={false}
              editable={!isSubmitting}
              error={fieldState.error?.message ? t(fieldState.error.message) : undefined}
              onBlur={field.onBlur}
              onChangeText={field.onChange}
              onSubmitEditing={() => void submit()}
              returnKeyType="done"
              value={field.value}
            />
          )}
        />
        {errors.root?.server?.message ? (
          <Text accessibilityRole="alert" className="font-vietnam text-body-sm text-danger">
            {errors.root.server.message}
          </Text>
        ) : null}
        <AuthSubmitButton
          title={t("auth.saveNewPassword")}
          disabled={!isStrongPassword(password)}
          loading={isSubmitting}
          onPress={() => void submit()}
        />
      </View>
      <Link href="/(auth)/login" dismissTo asChild>
        <Pressable className="min-h-12 items-center justify-center" disabled={isSubmitting}>
          <Text className="font-vietnam text-label-lg text-primary">{t("auth.backToSignIn")}</Text>
        </Pressable>
      </Link>
    </AuthScreenLayout>
  );
}
