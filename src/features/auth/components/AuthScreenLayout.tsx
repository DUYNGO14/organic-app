import { PrimaryBtn, type PrimaryBtnProps } from "@/components/common";
import { useAppColors } from "@/hooks/use-app-colors";
import { cn } from "@/lib/cn";
import Constants from "expo-constants";
import { Image } from "expo-image";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import {
    KeyboardAvoidingView,
    Platform,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    useWindowDimensions,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AuthBackdrop } from "@/features/auth/components/AuthBackdrop";

const authLogo = require("@/assets/images/logo-adigo/logo-dung.png");

type AuthScreenLayoutProps = {
  title: string;
  subtitle: ReactNode;
  children: ReactNode;
  onCancel?: () => void;
};

export function AuthScreenLayout({
  title,
  subtitle,
  children,
  onCancel,
}: AuthScreenLayoutProps) {
  const { t } = useTranslation();
  const colors = useAppColors();
  const { width } = useWindowDimensions();
  const wideLayout = width >= 640;
  const appVersion = Constants.expoConfig?.version;

  return (
    <View className="flex-1 bg-canvas">
      <AuthBackdrop />

      <SafeAreaView className="flex-1">
        <KeyboardAvoidingView
          className="flex-1"
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View
              className={cn(
                "w-full grow justify-center gap-6 self-center py-6",
                wideLayout ? "max-w-[960px] px-6" : "max-w-md px-4",
              )}
            >
                <Image
                  accessibilityLabel="Logo ADIGO"
                  contentFit="contain"
                  source={authLogo}
                  style={styles.logo}
                />
                <View
                  className="border border-on-photo/60 bg-surface/[0.94] [--color-primary:var(--color-cold)]"
                  style={[styles.card, { shadowColor: colors.authCardShadow }]}
                >
                  <View className="gap-6 p-6">
                    <View className="gap-2">
                      <Text
                        accessibilityRole="header"
                        className={`font-vietnam text-ink ${wideLayout ? "text-headline-lg" : "text-headline-lg-mobile"}`}
                      >
                        {title}
                      </Text>
                      <Text className="font-vietnam text-body-md text-muted">
                        {subtitle}
                      </Text>
                    </View>
                    {children}
                    {onCancel ? (
                      <PrimaryBtn
                        variant="ghost"
                        fullWidth
                        title={t("auth.continueAsGuest")}
                        onPress={onCancel}
                      />
                    ) : null}
                  </View>
                </View>
              {/* {!wideLayout ? (
                <Text className="text-center font-vietnam text-body-sm text-ink">
                  {t("auth.responsiblyGrownProduce")}
                </Text>
              ) : null} */}
            </View>
            <View className="gap-1 px-4 pb-4">
              {appVersion ? (
                <Text className="text-center font-vietnam text-body-sm text-on-photo">
                  {t("auth.version", { appVersion })}
                </Text>
              ) : null}
              <Pressable
                accessibilityRole="link"
                onPress={() => router.push("/legal/privacy")}
              >
                <Text className="text-center font-vietnam text-body-sm text-on-photo">
                  {t("auth.2026AdigoSecurityAndPrivacy")}
                </Text>
              </Pressable>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

export function AuthSubmitButton(props: PrimaryBtnProps) {
  return <PrimaryBtn {...props} fullWidth />;
}

const styles = StyleSheet.create({
  scrollContent: { flexGrow: 1 },
  logo: { width: 108, height: 90, alignSelf: "center" },
  card: {
    borderRadius: 28,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.14,
    shadowRadius: 20,
    elevation: 8,
  },
});
