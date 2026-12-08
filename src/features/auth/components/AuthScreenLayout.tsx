import { PrimaryBtn, type PrimaryBtnProps } from "@/components/common";
import { useAppColors } from "@/hooks/use-app-colors";
import { cn } from "@/lib/cn";
import Constants from "expo-constants";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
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
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Image
          accessible={false}
          source={require("@/assets/images/backgroud.png")}
          contentFit="cover"
          style={StyleSheet.absoluteFill}
        />
        <View
          className={colors.isDark ? "bg-canvas/80" : "bg-canvas/55"}
          style={StyleSheet.absoluteFill}
        />
      </View>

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
              <View
                className={
                  wideLayout ? "flex-row items-stretch gap-5" : "gap-6"
                }
              >
                <View
                  className={cn(
                    "items-center justify-center gap-3",
                    wideLayout && "w-1/3 px-4 py-8",
                  )}
                >
                  <Image
                    accessible
                    accessibilityLabel="ADIGO"
                    source={require("@/assets/images/logo-adigo/logo-dung.png")}
                    contentFit="contain"
                    style={styles.logo}
                  />
                  {wideLayout ? (
                    <Text className="text-center font-vietnam text-body-md text-ink">
                      {t("auth.responsiblyGrownProduce")}
                    </Text>
                  ) : null}
                </View>

                <View
                  className={cn(
                    "overflow-hidden rounded-xl border border-on-photo/40 bg-surface/[0.85] [--color-primary:var(--color-cold)]",
                    wideLayout && "min-w-0 flex-1",
                  )}
                >
                  <LinearGradient
                    pointerEvents="none"
                    colors={[
                      `${colors.onPhoto}${colors.isDark ? "24" : "B3"}`,
                      `${colors.onPhoto}00`,
                    ]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 0.75, y: 0.5 }}
                    style={StyleSheet.absoluteFill}
                  />
                  <View className={cn("gap-6", wideLayout ? "p-6" : "p-5")}>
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
              </View>

              {!wideLayout ? (
                <Text className="text-center font-vietnam text-body-sm text-ink">
                  {t("auth.responsiblyGrownProduce")}
                </Text>
              ) : null}
            </View>
            <View className="gap-1 px-4 pb-4">
              {appVersion ? (
                <Text className="text-center font-vietnam text-body-sm text-ink">
                  {t("auth.version", { appVersion })}
                </Text>
              ) : null}
              <Pressable
                accessibilityRole="link"
                onPress={() => router.push("/legal/privacy")}
              >
                <Text className="text-center font-vietnam text-body-sm text-ink">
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
  logo: { width: 120, height: 100 },
  scrollContent: { flexGrow: 1 },
});
