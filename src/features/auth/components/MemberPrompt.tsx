import { PrimaryBtn } from "@/components/common";
import { StackHeader } from "@/components/layout";
import { useHasAppHeader } from "@/components/layout/AppHeader/header-context";
import { useAuthStore } from "@/features/auth/store/auth.store";
import { requestSignIn } from "@/features/auth/store/member-access";
import { Image } from "expo-image";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export function MemberPrompt() {
  const { t } = useTranslation();

  return (
    <View testID="member-login-required" className="w-full max-w-md items-center gap-4 self-center px-3 py-6">
      <Image source={require("@/assets/images/auth/req-login.png")} contentFit="contain" accessibilityLabel="Minh họa người làm vườn ADIGO" style={{ width: 184, height: 184 }} />
      <View className="items-center gap-2">
        <Text accessibilityRole="header" className="text-center font-vietnam text-headline-sm text-ink">{t("auth.membersOnlyTitle")}</Text>
        <Text className="text-center font-vietnam text-body-md leading-6 text-muted">{t("auth.membersOnlyDescription")}</Text>
      </View>
      <PrimaryBtn fullWidth title={t("auth.signIn")} onPress={() => requestSignIn()} />
      <PrimaryBtn fullWidth variant="secondary" title={t("auth.signUp")} onPress={() => router.push("/(auth)/register")} />
    </View>
  );
}

export function MemberRoute({ title, children, showHeader = true, backgroundClassName = "bg-canvas", embedded = false }: { title: string; children: ReactNode; showHeader?: boolean; backgroundClassName?: string; embedded?: boolean }) {
  const hasAppHeader = useHasAppHeader();
  const session = useAuthStore((state) => state.session);
  if(session) return children;

  if(embedded) return (
    <ScrollView className={`flex-1 ${backgroundClassName}`} contentContainerStyle={{ flexGrow: 1, justifyContent: "center", padding: 16 }}>
      <MemberPrompt />
    </ScrollView>
  );

  return (
    <SafeAreaView className={`flex-1 ${backgroundClassName}`} edges={hasAppHeader ? ["bottom"] : ["top", "bottom"]}>
      {showHeader ? <StackHeader
        title={title}
        onBack={() => {
          if(router.canGoBack()) router.back();
          else router.replace("/(tabs)/home");
        }}
      /> : null}
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: "center", padding: 16 }}>
        <MemberPrompt />
      </ScrollView>
    </SafeAreaView>
  );
}
