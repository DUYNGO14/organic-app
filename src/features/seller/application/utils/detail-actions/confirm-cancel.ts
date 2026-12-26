import type { useSellerDetailState } from "@/features/seller/application/hooks/use-seller-detail-state";
import { getSellerErrorMessage } from "@/features/seller/shared/utils/seller-errors";
export function createConfirmCancel(context: Pick<ReturnType<typeof useSellerDetailState>, "query" | "status" | "app" | "setActionNotice" | "setCancelError" | "cancel" | "canCancel">) {
  const { query, status, app, setActionNotice, setCancelError, cancel, canCancel } = context;
  return async function confirmCancel() {
    if(!app || !canCancel) {
      setCancelError(
        "Trạng thái hồ sơ đã thay đổi. Vui lòng tải lại và kiểm tra.",
      );
      void query.refetch();
      void status.refetch();
      throw new Error("Hồ sơ không còn ở trạng thái có thể hủy.");
    }
    try {
      const [detailResult, statusResult] = await Promise.all([
        query.refetch(),
        status.refetch(),
      ]);
      if(detailResult.error) throw detailResult.error;
      if(statusResult.error) throw statusResult.error;
      if(
        !detailResult.data ||
        !["SUBMITTED", "CHANGES_REQUIRED"].includes(detailResult.data.status) ||
        statusResult.data?.application?.id !== app.id ||
        statusResult.data.application.status !== detailResult.data.status
      ) {
        throw new Error(
          "Trạng thái hồ sơ đã thay đổi. Vui lòng kiểm tra lại trước khi hủy.",
        );
      }
      const result = await cancel.mutateAsync({
        applicationId: app.id,
        body: {},
      });
      setActionNotice({
        message:
          result.status === "APPROVED"
            ? "Đã hủy bản cập nhật. Thông tin gian hàng đã duyệt vẫn được giữ."
            : "Đã hủy hồ sơ đăng ký gian hàng.",
        kind: "success",
      });
    } catch(error) {
      setCancelError(
        getSellerErrorMessage(error, "Không thể hủy hồ sơ. Vui lòng thử lại."),
      );
      void query.refetch();
      void status.refetch();
      throw error;
    }
  };
}
