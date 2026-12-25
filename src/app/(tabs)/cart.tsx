import { MemberRoute } from "@/features/auth/components/MemberPrompt";
import CartScreen from "@/features/cart/screens/CartScreen";
import { useTranslation } from "react-i18next";
import { AndroidTabBlurTarget } from "@/components/layout/BottomBar/AndroidTabBlurTarget";

export default function CartRoute() {
  const { t } = useTranslation();
  return <AndroidTabBlurTarget><MemberRoute title={t("common.cart")} showHeader={false}><CartScreen /></MemberRoute></AndroidTabBlurTarget>;
}
