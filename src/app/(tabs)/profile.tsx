import { AndroidTabBlurTarget } from "@/components/layout/BottomBar/AndroidTabBlurTarget";
import { ProfileScreen } from "@/features/account";
import { MemberRoute } from "@/features/auth";

export default function Route() {
  return (
    <AndroidTabBlurTarget>
      <MemberRoute title="" showHeader={false} embedded backgroundClassName="bg-surface-soft">
        <ProfileScreen />
      </MemberRoute>
    </AndroidTabBlurTarget>
  );
}
