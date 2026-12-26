import { useTranslation } from "react-i18next";
import { createAuthFormResolver } from "@/features/auth/schemas/auth-form-resolver";
import { forgotPasswordSchema, type ForgotPasswordInput } from "@/features/auth/schemas/auth.schema";
import { Link } from "expo-router";
import { Controller, useForm } from "react-hook-form";
import { Pressable, Text, View } from "react-native";
import { AuthEmailInput } from "@/features/auth/components/AuthEmailInput";
import { AuthScreenLayout, AuthSubmitButton } from "@/features/auth/components/AuthScreenLayout";

const resolver = createAuthFormResolver<ForgotPasswordInput>(forgotPasswordSchema);

export function ForgotPasswordScreen() {
  const { t } = useTranslation();
  const { control, handleSubmit, formState, setError } =
    useForm<ForgotPasswordInput>({
      defaultValues: { email: "" },
      resolver,
    });
  const { errors, isSubmitting } = formState;

  const submit = handleSubmit(() => {
    setError("root.server", { message: t("auth.passwordRecoveryUnavailable") });
  });

  return (
    <AuthScreenLayout
      title={t("auth.forgotPassword")}
      subtitle={t("auth.enterYourRegisteredEmailToReceive")}
    >
      <View className="gap-4">
        <Controller
          control={control}
          name="email"
          render={({ field, fieldState }) => (
            <AuthEmailInput
              editable={!isSubmitting}
              error={fieldState.error?.message ? t(fieldState.error.message) : undefined}
              onBlur={field.onBlur}
              onChangeText={field.onChange}
              onSubmitEditing={() => void submit()}
              returnKeyType="send"
              value={field.value}
            />
          )}
        />
        {errors.root?.server?.message ? (
          <Text
            accessibilityRole="alert"
            className="font-vietnam text-body-sm text-danger"
          >
            {errors.root.server.message}
          </Text>
        ) : null}
        <AuthSubmitButton
          loading={isSubmitting}
          onPress={() => void submit()}
          title={t("auth.sendVerificationCode")}
        />
      </View>
      <Link href="/(auth)/login" dismissTo asChild>
        <Pressable
          className="min-h-12 items-center justify-center"
          disabled={isSubmitting}
        >
          <Text className="font-vietnam text-label-lg text-primary">
            {t("auth.backToSignIn")}</Text>
        </Pressable>
      </Link>
    </AuthScreenLayout>
  );
}
