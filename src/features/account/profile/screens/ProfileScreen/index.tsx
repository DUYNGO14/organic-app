import { ConfirmModal, IconButton } from "@/components/common";
import { ScreenSkeleton, type ScreenLoadingProps } from "@/components/common/Skeleton/ScreenSkeleton";
import { useAuthStore, useSignOut } from "@/features/auth";
import { useSellerStatus } from "@/features/seller";
import { useAppColors } from "@/hooks/use-app-colors";
import { router } from "expo-router";
import { LogOut, Settings } from "lucide-react-native";
import { useState } from "react";
import { Platform, Pressable, ScrollView, Text, View } from "react-native";
import { PointHistorySheet } from "../../components/PointHistorySheet";
import { ProfileEditSheet } from "../../components/ProfileEditSheet";
import { ProfileHelpPanel } from "../../components/ProfileHelpPanel";
import { ProfileIdentityCard } from "../../components/ProfileIdentityCard";
import { ProfileOrderShortcuts } from "../../components/ProfileOrderShortcuts";
import { ProfilePreferencesPanel } from "../../components/ProfilePreferencesPanel";
import { ProfileQuickMenu } from "../../components/ProfileQuickMenu";
import { ProfileSellerCard } from "../../components/ProfileSellerCard";

type Panel = "edit" | "history" | "preferences" | "help" | "logout" | null;

export default function ProfileScreen({ isLoading = false }: ScreenLoadingProps = {}) {
  const colors = useAppColors();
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
        <IconButton label="Cài đặt tài khoản" size="lg" icon={<Settings size={19} color={colors.primary} />} onPress={() => setPanel("preferences")} />
      </View>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 12, gap: 12, paddingBottom: Platform.OS === "android" ? 112 : 80 }}>
        <ProfileIdentityCard session={session} onEdit={() => setPanel("edit")} onHistory={() => setPanel("history")} />
        <ProfileSellerCard status={seller.data} loading={seller.isPending} error={seller.error} retry={() => { void seller.refetch(); }} />
        <ProfileOrderShortcuts />
        <ProfileQuickMenu onEdit={() => setPanel("edit")} onHelp={() => setPanel("help")} />
        <Pressable accessibilityRole="button" onPress={() => setPanel("logout")} className="min-h-12 items-center justify-center rounded border border-card-border bg-surface px-3">
          <Text className="font-vietnam text-body-sm text-muted">Đăng xuất</Text>
        </Pressable>
      </ScrollView>
    </View>
    {panel === "edit" ? <ProfileEditSheet session={session} onClose={() => closePanel("edit")} /> : null}
    {panel === "history" ? <PointHistorySheet onClose={() => closePanel("history")} /> : null}
    {panel === "preferences" ? <ProfilePreferencesPanel onClose={() => closePanel("preferences")} /> : null}
    {panel === "help" ? <ProfileHelpPanel onClose={() => closePanel("help")} /> : null}
    <ConfirmModal visible={panel === "logout"} title="Đăng xuất khỏi tài khoản?" message="Bạn có thể đăng nhập lại để tiếp tục mua sắm và quản lý đơn hàng."
      cancelLabel="Ở lại" confirmLabel="Đăng xuất" variant="danger" icon={LogOut} errorMessage="Không thể đăng xuất. Vui lòng thử lại."
      onClose={() => closePanel("logout")} onConfirm={confirmSignOut} />
  </View>;
}
