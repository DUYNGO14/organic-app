import { ConfirmModal } from "@/components/common";
import { ScreenSkeleton, type ScreenLoadingProps } from "@/components/feedback/Skeleton/ScreenSkeleton";
import { useAuthStore } from "@/features/auth/public";
import { useSignOut } from "@/features/auth";
import { useSellerStatus } from "@/features/seller/public";
import { router } from "expo-router";
import { LogOut } from "lucide-react-native";
import { useState } from "react";
import { Platform, Pressable, ScrollView, Text, View } from "react-native";
import { PointHistorySheet } from "@/features/account/profile/components/PointHistorySheet";
import { ProfileEditSheet } from "@/features/account/profile/components/ProfileEditSheet";
import { ProfileIdentityCard } from "@/features/account/profile/components/ProfileIdentityCard";
import { ProfileOrderShortcuts } from "@/features/account/profile/components/ProfileOrderShortcuts";
import { ProfilePreferencesSection } from "@/features/account/profile/components/ProfilePreferencesSection";
import { ProfileQuickMenu } from "@/features/account/profile/components/ProfileQuickMenu";
import { ProfileSellerCard } from "@/features/account/profile/components/ProfileSellerCard";

type Panel = "edit" | "history" | "logout" | null;

export default function ProfileScreen({ isLoading = false }: ScreenLoadingProps = {}) {
  const session = useAuthStore((state) => state.session);
  const signOut = useSignOut();
  const seller = useSellerStatus();
  const [panel, setPanel] = useState<Panel>(null);
  function closePanel(expected: Panel) { setPanel((current) => current === expected ? null : current); }
  async function confirmSignOut() { await signOut(); router.replace("/(tabs)/home"); }
  if (isLoading) return <ScreenSkeleton variant="profile" />;
  if (!session) return null;
  return <View testID="buyer-profile-screen" className="flex-1 bg-surface-soft">
    <View className="flex-1" accessibilityElementsHidden={panel !== null} importantForAccessibility={panel ? "no-hide-descendants" : "auto"}>
      <View className="min-h-12 flex-row items-center justify-between border-b border-card-border bg-surface pl-3 pr-1">
        <Text accessibilityRole="header" className="font-vietnam text-label-lg text-primary">Tài khoản</Text>
      </View>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 12, gap: 12, paddingBottom: Platform.OS === "android" ? 112 : 80 }}>
        <ProfileIdentityCard session={session} onEdit={() => setPanel("edit")} onHistory={() => setPanel("history")} />
        <ProfileSellerCard status={seller.data} loading={seller.isPending} error={seller.error} retry={() => { void seller.refetch(); }} onSupport={() => router.push("/support-center")} />
        <ProfileOrderShortcuts />
        <ProfilePreferencesSection />
        <ProfileQuickMenu onSecurity={() => router.push("/account-security")} onHelp={() => router.push("/support-center")} />
        <Pressable accessibilityRole="button" onPress={() => setPanel("logout")} className="min-h-12 items-center justify-center rounded border border-card-border bg-surface px-3">
          <Text className="font-vietnam text-body-sm text-muted">Đăng xuất</Text>
        </Pressable>
      </ScrollView>
    </View>
    {panel === "edit" ? <ProfileEditSheet session={session} onClose={() => closePanel("edit")} /> : null}
    {panel === "history" ? <PointHistorySheet onClose={() => closePanel("history")} /> : null}
    <ConfirmModal visible={panel === "logout"} title="Đăng xuất khỏi tài khoản?" message="Bạn có thể đăng nhập lại để tiếp tục mua sắm và quản lý đơn hàng."
      cancelLabel="Ở lại" confirmLabel="Đăng xuất" variant="danger" icon={LogOut} errorMessage="Không thể đăng xuất. Vui lòng thử lại."
      onClose={() => closePanel("logout")} onConfirm={confirmSignOut} />
  </View>;
}
