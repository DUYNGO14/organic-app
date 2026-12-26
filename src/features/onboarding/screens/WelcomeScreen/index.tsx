import { PrimaryBtn } from "@/components/common";
import { LaunchBackdrop } from "@/components/layout/StartupSplash/LaunchBackdrop";
import { StartupVideo } from "@/components/layout/StartupSplash/StartupVideo";
import { useAuthStore } from "@/features/auth/public";
import { useAppColors } from "@/hooks/use-app-colors";
import { mmkvStorage } from "@/utils/mmkv";
import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import {
  ArrowRight,
  ScanLine,
  ShieldCheck,
  Sparkles,
} from "lucide-react-native";
import { useCallback, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { requestOnboardingPermissions } from "@/features/onboarding/request-onboarding-permissions";

const logo = require("@/assets/images/logo-adigo/logo-dung.png");
const introVideoSeenKey = "onboarding.introVideoSeen";

export default function WelcomeScreen() {
  const { t } = useTranslation();
  const completeOnboarding = useAuthStore((state) => state.completeOnboarding);
  const colors = useAppColors();
  const [isStarting, setIsStarting] = useState(false);
  const [showIntroVideo, setShowIntroVideo] = useState(
    () => mmkvStorage.getItem(introVideoSeenKey) !== "true",
  );
  const starting = useRef(false);

  const completeIntroVideo = useCallback(() => {
    mmkvStorage.setItem(introVideoSeenKey, "true");
    setShowIntroVideo(false);
  }, []);

  async function handleStart(destination: "/(tabs)/home" | "/(auth)/login") {
    if (starting.current) return;
    starting.current = true;
    setIsStarting(true);
    try {
      await requestOnboardingPermissions(t("common.notifications"));
      await completeOnboarding();
      router.replace(destination);
    } finally {
      starting.current = false;
      setIsStarting(false);
    }
  }

  return (
    <View className="flex-1 bg-canvas">
      <LaunchBackdrop />

      <SafeAreaView className="flex-1" edges={["top", "bottom"]}>
        <ScrollView
          contentContainerClassName="grow px-4 pb-4 pt-3"
          showsVerticalScrollIndicator={false}
        >
          <View className="self-center overflow-hidden rounded-full border border-card-border bg-surface/85">
            <LinearGradient
              colors={[`${colors.logoStart}16`, `${colors.logoEnd}12`]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            <View className="min-h-10 flex-row items-center gap-2 px-4 py-2">
              <Sparkles color={colors.logoEnd} size={16} />
              <Text className="font-vietnam text-label-sm text-ink">
                {t("onboarding.traceableProduce")}
              </Text>
            </View>
          </View>

          <View className="flex-1 justify-center py-6">
            <View className="overflow-hidden rounded-xl border border-card-border bg-surface/90 p-6">
              <LinearGradient
                pointerEvents="none"
                colors={[
                  `${colors.logoStart}20`,
                  `${colors.logoEnd}0A`,
                  `${colors.surface}00`,
                ]}
                locations={[0, 0.5, 1]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
              />
              <View className="items-center">
                <View className="h-36 w-36 items-center justify-center">
                  <View pointerEvents="none" />
                  <Image
                    accessibilityLabel="Logo ADIGO"
                    contentFit="contain"
                    source={logo}
                    style={{ height: 104, width: 104 }}
                  />
                </View>
                <Text className="mt-3 max-w-[300px] text-center font-vietnam text-body-lg text-ink">
                  {t("onboarding.fromOrganicFarmsToHealthyMeals")}
                </Text>
                <Text className="mt-3 text-center font-vietnam text-body-md text-muted">
                  {t("onboarding.knowWhereYourFoodComesFrom")}
                </Text>
              </View>

              <View className="mt-7 flex-row gap-3 border-t border-border pt-5">
                <View className="min-w-0 flex-1 flex-row items-center gap-2">
                  <View className="h-10 w-10 items-center justify-center rounded-full bg-surface-container">
                    <ScanLine color={colors.logoStart} size={19} />
                  </View>
                  <View className="min-w-0 flex-1">
                    <Text className="font-vietnam text-label-md text-ink">
                      {t("onboarding.easyToTrace")}
                    </Text>
                    <Text className="font-vietnam text-body-sm text-muted">
                      {t("onboarding.everyBatchOfProduce")}
                    </Text>
                  </View>
                </View>
                <View className="min-w-0 flex-1 flex-row items-center gap-2">
                  <View className="h-10 w-10 items-center justify-center rounded-full bg-surface-container">
                    <ShieldCheck color={colors.logoEnd} size={19} />
                  </View>
                  <View className="min-w-0 flex-1">
                    <Text className="font-vietnam text-label-md text-ink">
                      {t("onboarding.carefullySelected")}
                    </Text>
                    <Text className="font-vietnam text-body-sm text-muted">
                      {t("onboarding.forHomeCooking")}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </View>

          <View className="gap-3">
            <Text className="text-center font-vietnam text-body-sm text-ink">
              {t("onboarding.permissionsHint")}
            </Text>
            <PrimaryBtn
              fullWidth
              className="min-h-[52px] rounded-xl"
              loading={isStarting}
              title={t("onboarding.exploreAsGuest")}
              trailingIcon={<ArrowRight color={colors.onPrimary} size={20} />}
              onPress={() => void handleStart("/(tabs)/home")}
            />
            <PrimaryBtn
              fullWidth
              disabled={isStarting}
              variant="secondary"
              title={t("auth.signIn")}
              onPress={() => void handleStart("/(auth)/login")}
            />
            <View className="flex-row items-center justify-center gap-x-2">
              <PrimaryBtn
                className="min-w-0 flex-1 px-1"
                labelClassName="text-center text-label-sm"
                variant="ghost"
                disabled={isStarting}
                title={t("auth.termsOfUse")}
                onPress={() => router.push("/legal/terms")}
              />
              <PrimaryBtn
                className="min-w-0 flex-1 px-1"
                labelClassName="text-center text-label-sm"
                variant="ghost"
                disabled={isStarting}
                title={t("auth.privacyPolicy")}
                onPress={() => router.push("/legal/privacy")}
              />
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
      {showIntroVideo ? (
        <View style={StyleSheet.absoluteFill}>
          <StartupVideo onComplete={completeIntroVideo} />
          <SafeAreaView
            edges={["top"]}
            pointerEvents="box-none"
            style={StyleSheet.absoluteFill}
          >
            <Pressable
              accessibilityRole="button"
              onPress={completeIntroVideo}
              className="mr-4 mt-2 min-h-12 self-end items-center justify-center rounded-full bg-surface/90 px-4"
            >
              <Text className="font-vietnam text-label-md text-ink">
                {t("onboarding.skipIntroVideo")}
              </Text>
            </Pressable>
          </SafeAreaView>
        </View>
      ) : null}
    </View>
  );
}
