import HomeScreen from "@/features/home/screens/HomeScreen";
import { AndroidTabBlurTarget } from "@/components/layout/BottomBar/AndroidTabBlurTarget";

export default function HomeRoute() {
  return (
    <AndroidTabBlurTarget>
      <HomeScreen />
    </AndroidTabBlurTarget>
  );
}
