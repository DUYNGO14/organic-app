import { useTranslation } from "react-i18next";
import { localizeContent } from "@/localization/content";
import { Text, View } from "react-native";
import { router } from "expo-router";
import { PrimaryBtn } from "@/components/common/index";
import type { SellerOnboardingStatus } from "../schemas/seller-status.schema";
import { ApplicationBadge } from "./ApplicationBadge";
import { SellerNavigationRow } from "./SellerNavigationRow";

export function SellerApplicationStatus({ status }: { status?: SellerOnboardingStatus }) {
  useTranslation();
  if (!status) return null;
  const app = status.application;
  const start = status.nextAction === "START_APPLICATION" && !status.hasSeller;
  const pendingUpdate = app?.isProfileUpdate && ["SUBMITTED", "UNDER_REVIEW"].includes(app.status);
  return <View className="gap-4 rounded-xl bg-surface-soft p-5">
    {app ? <>
      <ApplicationBadge status={app.status} />
      <Text className="font-vietnam text-body-emphasis text-ink">{localizeContent("Mã hồ sơ: ")}{app.code || app.id}</Text>
      <Text className="font-vietnam text-body-md text-muted">
        {pendingUpdate && status.seller?.status === "ACTIVE"
          ? localizeContent("uiText.yourLegalUpdateIsUnderReviewTheShopRemainsActiveWithItsPreviouslyApprovedInformation", "Đang xét duyệt cập nhật pháp lý. Gian hàng vẫn hoạt động theo thông tin đã duyệt trước đó.")
          : app.status === "CANCELLED" ? localizeContent("uiText.thisApplicationHasBeenCancelledYouCanStillViewItsDetailsAndHistory", "Hồ sơ này đã hủy. Bạn có thể xem lại thông tin và lịch sử xử lý.")
          : app.status === "CHANGES_REQUIRED" ? localizeContent("uiText.pleaseProvideTheRequestedInformationSoTheReviewCanContinue", "Vui lòng bổ sung các thông tin được yêu cầu để tiếp tục xét duyệt.")
          : app.status === "REJECTED" ? localizeContent("uiText.thisApplicationWasRejectedViewTheDetailsToSeeWhy", "Hồ sơ đã bị từ chối. Xem chi tiết để biết lý do.")
          : app.isProfileUpdate ? localizeContent("uiText.legalInformationUpdateApplication", "Hồ sơ cập nhật thông tin pháp lý.") : localizeContent("uiText.shopRegistrationApplication", "Hồ sơ đăng ký gian hàng.")}
      </Text>
      {app.review?.reason ? <Text className="font-vietnam text-body-md text-danger">{app.review.reason}</Text> : null}
      <SellerNavigationRow title={app.isProfileUpdate ? localizeContent("uiText.viewUpdateApplication", "Xem hồ sơ cập nhật") : localizeContent("uiText.viewApplicationDetails", "Xem chi tiết hồ sơ")}
        onPress={() => router.push({ pathname: "/seller-application-detail", params: { applicationId: app.id } })} />
    </> : <Text className="font-vietnam text-body-md text-muted">{localizeContent("uiText.youHaveNotCreatedAShopApplicationYet", "Bạn chưa có hồ sơ đăng ký gian hàng.")}</Text>}
    {start ? <PrimaryBtn fullWidth labelClassName="text-center shrink" title={app ? localizeContent("uiText.startANewApplication", "Đăng ký hồ sơ mới") : localizeContent("uiText.registerAShop", "Đăng ký gian hàng")}
      onPress={() => router.push("/seller-registration")} /> : null}
  </View>;
}
