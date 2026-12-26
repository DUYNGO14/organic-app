import { profileIdentity, profileMembership } from "@/features/account/profile/utils/profile-presentation";
import { getUserAvatarUri } from "@/features/account/profile/utils/user-avatar";
import { useAppColors } from "@/hooks/use-app-colors";
import type { AuthSession } from "@/types/user";
import { Image } from "expo-image";
import { ChevronRight, Sparkles, UserRound } from "lucide-react-native";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";

export function ProfileIdentityCard({ session, onEdit, onHistory }: { session: AuthSession; onEdit: () => void; onHistory: () => void }) {
  const colors = useAppColors();
  const identity = profileIdentity(session), membership = profileMembership(session.userId);
  const uri = getUserAvatarUri(session.userData?.avatarUri) ?? (membership ? "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80" : undefined);
  const [failedUri, setFailedUri] = useState<string>();
  return <View testID="profile-identity" className="gap-3 rounded-md border border-card-border bg-surface p-3">
    <Pressable accessibilityRole="button" accessibilityLabel="Xem và chỉnh sửa tài khoản" onPress={onEdit} className="min-h-16 flex-row items-center gap-3">
      <View className={membership ? "h-16 w-16 items-center justify-center overflow-hidden rounded-full border-2 border-rating bg-secondary-container" : "h-16 w-16 items-center justify-center overflow-hidden rounded-full border border-card-border bg-secondary-container"}>
        {uri && failedUri !== uri ? <Image source={uri} contentFit="cover" style={{ width: "100%", height: "100%" }} onError={() => setFailedUri(uri)} /> : <UserRound size={30} color={colors.primary} />}
      </View>
      <View className="min-w-0 flex-1 gap-1">
        <Text numberOfLines={2} className="font-vietnam text-body-emphasis text-ink">{identity.name}</Text>
        <Text numberOfLines={1} className="font-vietnam text-body-sm text-muted">{identity.contact}</Text>
        <View className={membership ? "self-start rounded-full bg-warning-container px-2 py-1" : "self-start rounded-full bg-secondary-container px-2 py-1"}>
          <Text className={membership ? "font-vietnam text-card-meta text-warning" : "font-vietnam text-card-meta text-primary"}>{membership?.tier ?? "Thành viên ADIGO"}</Text>
        </View>
      </View>
      <ChevronRight size={15} color={colors.muted} />
    </Pressable>
    {membership ? <Pressable accessibilityRole="button" accessibilityLabel="Xem lịch sử điểm tích lũy" onPress={onHistory} className="min-h-12 gap-2 border-t border-card-border pt-3">
      <View className="flex-row items-center gap-1"><Sparkles size={13} color={colors.warning} />
        <Text className="font-vietnam text-card-label text-warning">{membership.points.toLocaleString("vi-VN")} điểm tích lũy · Bản demo</Text></View>
      <View accessibilityRole="progressbar" accessibilityLabel={`Tiến độ lên ${membership.nextTier}`} accessibilityValue={{ min: 0, max: membership.nextLevel, now: membership.points }} className="h-1.5 overflow-hidden rounded-full bg-secondary-container">
        <View className="h-full rounded-full bg-rating" style={{ width: `${Math.min(100, membership.points / membership.nextLevel * 100)}%` }} />
      </View>
      <Text className="font-vietnam text-card-meta text-muted">Cần {membership.nextLevel - membership.points} điểm để lên {membership.nextTier}</Text>
    </Pressable> : null}
  </View>;
}
