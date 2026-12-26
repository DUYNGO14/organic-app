import { ConfirmModal } from "@/components/common";
import type { useSellerDetail } from "@/features/seller/application/hooks/use-seller-detail";
import { localizeContent } from "@/localization/content";
export function SellerCancelApplicationModal({ model }: { model: ReturnType<typeof useSellerDetail> }) {
  const { showCancel, app, cancelError, setShowCancel, confirmCancel } = model;
  if(!app) return null;
  return (<ConfirmModal
    visible={showCancel}
    title={
      app?.isProfileUpdate
        ? localizeContent(
          "uiText.cancelThisApplicationUpdate",
          "Hủy bản cập nhật hồ sơ?",
        )
        : localizeContent(
          "uiText.cancelThisRegistrationApplication",
          "Hủy hồ sơ đăng ký?",
        )
    }
    message={
      app?.isProfileUpdate
        ? localizeContent(
          "uiText.thePendingUpdateWillBeCancelledPreviouslyApprovedShopInformationWillRemainInPlace",
          "Bản cập nhật đang chờ sẽ bị hủy. Thông tin gian hàng đã duyệt vẫn được giữ.",
        )
        : localizeContent(
          "uiText.theReviewWillStopYouWillNeedANewApplicationToRegisterAgain",
          "Hồ sơ sẽ ngừng xét duyệt. Bạn sẽ cần tạo hồ sơ mới nếu muốn đăng ký lại.",
        )
    }
    confirmLabel={
      app?.isProfileUpdate
        ? localizeContent("uiText.cancelUpdate", "Hủy bản cập nhật")
        : localizeContent("uiText.cancelApplication", "Hủy hồ sơ")
    }
    cancelLabel={localizeContent("uiText.keepApplication", "Giữ hồ sơ")}
    variant="danger"
    errorMessage={cancelError}
    onClose={() => setShowCancel(false)}
    onConfirm={confirmCancel}
  />);
}
