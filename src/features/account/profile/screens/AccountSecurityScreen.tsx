import { ConfirmModal, IconButton } from "@/components/common";
import { StackHeader } from "@/components/layout";
import { useAuthStore } from "@/features/auth/public";
import { useAppColors } from "@/hooks/use-app-colors";
import { router } from "expo-router";
import {
  Bell,
  CalendarDays,
  ChevronRight,
  CircleHelp,
  Download,
  Eye,
  Fingerprint,
  KeyRound,
  Link2,
  LockKeyhole,
  Mail,
  MonitorSmartphone,
  Phone,
  ShieldCheck,
  Trash2,
  UserRound,
} from "lucide-react-native";
import { useMemo, useState, type ReactNode } from "react";
import { Pressable, ScrollView, Switch, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import { ProfileEditSheet } from "@/features/account/profile/components/ProfileEditSheet";

type RowProps = {
  title: string;
  value?: string;
  subtitle?: string;
  Icon: typeof UserRound;
  onPress?: () => void;
  danger?: boolean;
};

export function AccountSecurityScreen() {
  const colors = useAppColors();
  const session = useAuthStore((state) => state.session);
  const [editingProfile, setEditingProfile] = useState(false);
  const [deleteConfirmationVisible, setDeleteConfirmationVisible] = useState(false);

  const name = session?.userData?.name?.trim() || "Chưa cập nhật";
  const email = session?.userData?.email?.trim() || "Chưa cập nhật";
  const phone = session?.phone?.trim() || "Chưa cập nhật";
  const birthDate = typeof session?.userData?.birthDate === "string" ? session.userData.birthDate : "";
  const gender = typeof session?.userData?.gender === "string" ? session.userData.gender : "";
  const accountScore = useMemo(() => Math.round(([name, email, phone, birthDate, gender].filter((value) => value && value !== "Chưa cập nhật").length / 5) * 100), [birthDate, email, gender, name, phone]);
  if (!session) return null;

  function editProfile() {
    setEditingProfile(true);
  }

  function unavailable(feature: string) {
    Toast.show({ type: "info", text1: feature, text2: "Tính năng này chưa được kết nối trong phiên bản hiện tại." });
  }

  function requestDeletion() {
    setDeleteConfirmationVisible(true);
  }

  return <SafeAreaView testID="account-security-screen" className="flex-1 bg-surface-soft" edges={["top", "bottom", "left", "right"]}>
    <StackHeader title="Bảo mật & Tài khoản" rightAction={<IconButton label="Trung tâm hỗ trợ" icon={<CircleHelp size={19} color={colors.primary} />} onPress={() => router.push("/support-center")} />} />
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 12, paddingBottom: 28, gap: 8 }}>
      <View className="gap-2 rounded-lg border border-primary/15 bg-primary-container/20 p-3">
        <View className="flex-row items-center gap-2">
          <ShieldCheck size={22} color={colors.primary} />
          <View className="min-w-0 flex-1">
            <Text className="font-vietnam text-label-md text-ink">Mức độ hoàn thiện tài khoản: {accountScore}%</Text>
            <Text className="font-vietnam text-card-meta text-muted">Hoàn tất thông tin liên hệ để dễ khôi phục tài khoản.</Text>
          </View>
        </View>
        <View className="h-2 overflow-hidden rounded-full bg-surface-container-low"><View className="h-full rounded-full bg-primary" style={{ width: `${accountScore}%` }} /></View>
        <Pressable accessibilityRole="button" onPress={editProfile} className="self-start rounded-full bg-primary px-3 py-2 active:opacity-80">
          <Text className="font-vietnam text-card-label text-on-primary">Cập nhật thông tin</Text>
        </Pressable>
      </View>

      <Section title="THÔNG TIN TÀI KHOẢN">
        <InfoRow title="Họ và tên" value={name} Icon={UserRound} onPress={editProfile} />
        <InfoRow title="Số điện thoại" value={phone} Icon={Phone} onPress={editProfile} />
        <InfoRow title="Địa chỉ Email" value={email} Icon={Mail} onPress={editProfile} />
        <InfoRow title="Ngày sinh & Giới tính" value={[birthDate, gender].filter(Boolean).join(" · ") || "Chưa cập nhật"} Icon={CalendarDays} onPress={editProfile} last />
      </Section>

      <Section title="BẢO MẬT & ĐĂNG NHẬP">
        <InfoRow title="Đổi mật khẩu" subtitle="Cập nhật thông tin đăng nhập" Icon={LockKeyhole} onPress={() => unavailable("Đổi mật khẩu")} />
        <View className="min-h-12 flex-row items-center gap-2 px-3 py-2">
          <Fingerprint size={18} color={colors.primary} />
          <View className="min-w-0 flex-1">
            <Text className="font-vietnam text-body-sm text-ink">Xác thực sinh trắc học</Text>
            <Text className="font-vietnam text-card-meta text-muted">Chưa hỗ trợ trên phiên bản này</Text>
          </View>
          <Switch value={false} disabled trackColor={{ false: colors.border, true: colors.primary }} thumbColor={colors.surface} />
        </View>
        <InfoRow title="Xác thực 2 yếu tố (2FA)" subtitle="Chưa bật · tính năng chưa khả dụng" Icon={KeyRound} onPress={() => unavailable("Xác thực 2 yếu tố")} />
        <InfoRow title="Thiết bị đã đăng nhập" subtitle="Quản lý phiên đăng nhập" Icon={MonitorSmartphone} onPress={() => unavailable("Thiết bị đã đăng nhập")} last />
      </Section>

      <Section title="QUYỀN RIÊNG TƯ & LIÊN KẾT">
        <InfoRow title="Cài đặt quyền riêng tư" subtitle="Quản lý cách sử dụng thông tin" Icon={Eye} onPress={() => unavailable("Cài đặt quyền riêng tư")} />
        <InfoRow title="Tài khoản liên kết" subtitle="Google, Apple và các dịch vụ khác" Icon={Link2} onPress={() => unavailable("Tài khoản liên kết")} />
        <InfoRow title="Cài đặt thông báo" subtitle="Đơn hàng, tin nhắn và ưu đãi" Icon={Bell} onPress={() => router.push("/notification-settings")} />
        <InfoRow title="Yêu cầu trích xuất dữ liệu cá nhân" Icon={Download} onPress={() => unavailable("Trích xuất dữ liệu")} last />
      </Section>

      <Section title="QUẢN LÝ TÀI KHOẢN">
        <InfoRow title="Yêu cầu xóa tài khoản" subtitle="Liên hệ hỗ trợ để được hướng dẫn" Icon={Trash2} danger onPress={requestDeletion} last />
      </Section>
    </ScrollView>
    {editingProfile ? <ProfileEditSheet session={session} onClose={() => setEditingProfile(false)} /> : null}
    <ConfirmModal visible={deleteConfirmationVisible} title="Yêu cầu xóa tài khoản?"
      message="Yêu cầu xóa tài khoản chưa được hỗ trợ trực tiếp trong ứng dụng. Bạn có thể liên hệ ADIGO để được hướng dẫn."
      cancelLabel="Đóng" confirmLabel="Liên hệ hỗ trợ" onClose={() => setDeleteConfirmationVisible(false)}
      onConfirm={() => router.push("/support-center")} />
  </SafeAreaView>;
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return <View className="overflow-hidden rounded-lg border border-card-border bg-surface">
    <Text className="px-3 pb-1 pt-3 font-vietnam text-overline text-muted">{title}</Text>
    {children}
  </View>;
}

function InfoRow({ title, value, subtitle, Icon, onPress, danger, last }: RowProps & { last?: boolean }) {
  const colors = useAppColors();
  return <Pressable accessibilityRole="button" onPress={onPress} className={`min-h-12 flex-row items-center gap-2 px-3 py-2 ${last ? "" : "border-b border-card-border"} active:bg-surface-soft`}>
    <Icon size={17} color={danger ? colors.danger : colors.primary} />
    <View className="min-w-0 flex-1">
      <Text className={`font-vietnam text-body-sm ${danger ? "text-error" : "text-ink"}`}>{title}</Text>
      {subtitle ? <Text className="font-vietnam text-card-meta text-muted">{subtitle}</Text> : null}
    </View>
    {value ? <Text numberOfLines={1} className="max-w-[45%] font-vietnam text-card-meta text-muted">{value}</Text> : null}
    <ChevronRight size={16} color={colors.muted} />
  </Pressable>;
}
