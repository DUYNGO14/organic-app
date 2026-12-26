import { MemberRoute } from "@/features/auth";
import { NotificationsScreen } from "@/features/notifications";
import { useTranslation } from "react-i18next";

export default function NotificationsRoute() {
  const { t } = useTranslation();
  return <MemberRoute title={t("common.notifications")}><NotificationsScreen /></MemberRoute>;
}
