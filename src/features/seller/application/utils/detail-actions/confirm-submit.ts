import type { useSellerDetailState } from "@/features/seller/application/hooks/use-seller-detail-state";
import { canResumeApplication } from "@/features/seller/shared/utils/seller-presentation";
import { getSellerErrorMessage } from "@/features/seller/shared/utils/seller-errors";
export function createConfirmSubmit(context: Pick<ReturnType<typeof useSellerDetailState>, "query" | "status" | "app" | "setShowSubmit" | "setActionNotice" | "config" | "submit" | "validation">) {
  const { query, status, app, setShowSubmit, setActionNotice, config, submit, validation } = context;
  return async function confirmSubmit() {
    if(!app) return;
    setActionNotice(undefined);
    try {
      const latest = await Promise.all([
        query.refetch(),
        status.refetch(),
        validation.refetch(),
        config.refetch(),
      ]);
      const [detailResult, statusResult, validationResult, configResult] =
        latest;
      if(latest.some((result) => result.error))
        throw latest.find((result) => result.error)?.error;
      if(
        !detailResult.data ||
        !canResumeApplication(statusResult.data, app.id) ||
        !["DRAFT", "CHANGES_REQUIRED"].includes(detailResult.data.status)
      ) {
        setActionNotice({
          message:
            "Trạng thái hồ sơ đã thay đổi. Vui lòng kiểm tra lại trước khi gửi.",
          kind: "error",
        });
        setShowSubmit(false);
        return;
      }
      if(!validationResult.data?.valid) {
        setActionNotice({
          message:
            "Hồ sơ chưa đủ điều kiện gửi. Vui lòng kiểm tra các mục cần bổ sung bên dưới.",
          kind: "error",
        });
        setShowSubmit(false);
        return;
      }
      if(!configResult.data)
        throw new Error("Không thể tải phiên bản điều khoản hiện tại.");
      await submit.mutateAsync({
        applicationId: app.id,
        body: {
          termsAcceptance: {
            accepted: true,
            termsVersion: configResult.data.termsVersion,
            privacyPolicyVersion: configResult.data.privacyPolicyVersion,
          },
        },
      });
      setShowSubmit(false);
      setActionNotice({
        message:
          "Đã gửi hồ sơ xét duyệt. Bạn có thể theo dõi trạng thái tại đây.",
        kind: "success",
      });
    } catch(error) {
      setShowSubmit(false);
      setActionNotice({
        message: getSellerErrorMessage(
          error,
          "Không thể gửi hồ sơ. Vui lòng thử lại.",
        ),
        kind: "error",
      });
      void query.refetch();
      void status.refetch();
      void config.refetch();
    }
  };
}
