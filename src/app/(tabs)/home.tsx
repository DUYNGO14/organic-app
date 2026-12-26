import { HomeScreen } from "@/features/home";
import { AndroidTabBlurTarget } from "@/components/layout/BottomBar/AndroidTabBlurTarget";

export default function HomeRoute() {
  return (
    <AndroidTabBlurTarget>
      <HomeScreen />
    </AndroidTabBlurTarget>
  );
}
