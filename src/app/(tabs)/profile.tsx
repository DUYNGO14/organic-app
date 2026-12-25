import { ProfileScreen } from "@/features/account";
import { useAuthStore } from "@/features/auth/auth.store";
import { MemberPrompt } from "@/features/auth/components/MemberPrompt";
import { ScrollView } from "react-native";
import { AndroidTabBlurTarget } from "@/components/layout/BottomBar/AndroidTabBlurTarget";

export default function ProfileRoute() {
  const session = useAuthStore((state) => state.session);
  return <AndroidTabBlurTarget>{session ? <ProfileScreen /> : (
    <ScrollView className="flex-1 bg-surface-soft" contentContainerStyle={{ flexGrow: 1, justifyContent: "center", padding: 16 }}>
      <MemberPrompt />
    </ScrollView>
  )}</AndroidTabBlurTarget>;
}
