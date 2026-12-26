import { router } from "expo-router";
import { Bell, FileText, MapPin, MessageCircle, ShieldCheck, Ticket } from "lucide-react-native";
import { View } from "react-native";
import { ProfileMenuRow } from "@/features/account/profile/components/ProfileMenuRow";

export function ProfileQuickMenu({ onSecurity, onHelp }: { onSecurity: () => void; onHelp: () => void }) {
  return <View className="overflow-hidden rounded-md border border-card-border bg-surface">
    <ProfileMenuRow label="Ví Voucher & Ưu đãi" Icon={Ticket} onPress={() => router.push("/voucher-wallet")} />
    <ProfileMenuRow label="Sổ địa chỉ giao hàng" Icon={MapPin} onPress={() => router.push("/address-book")} />
    <ProfileMenuRow label="Bảo mật & Tài khoản" Icon={ShieldCheck} onPress={onSecurity} />
    <ProfileMenuRow label="Thông báo" Icon={Bell} onPress={() => router.push("/notifications")} />
    <ProfileMenuRow label="Trợ giúp & Liên hệ hỗ trợ" Icon={MessageCircle} onPress={onHelp} />
    <ProfileMenuRow label="Chính sách & Điều khoản" Icon={FileText} onPress={() => router.push("/legal")} />
  </View>;
}
