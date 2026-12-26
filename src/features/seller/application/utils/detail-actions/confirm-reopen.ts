import type { useSellerDetailState } from "@/features/seller/application/hooks/use-seller-detail-state";
import { getSellerErrorMessage } from "@/features/seller/shared/utils/seller-errors";
import { router } from "expo-router";
export function createConfirmReopen(context: Pick<ReturnType<typeof useSellerDetailState>, "query" | "status" | "app" | "setReopenError" | "reopen" | "canReopen">) {
  const { query, status, app, setReopenError, reopen, canReopen } = context;
  return async function confirmReopen() {
    if(!app || !canReopen) {
      setReopenError(
        "Trạng thái hồ sơ đã thay đổi. Vui lòng tải lại và kiểm tra.",
      );
      void query.refetch();
      void status.refetch();
      throw new Error("Hồ sơ không còn ở trạng thái có thể rút.");
    }
    try {
      await reopen.mutateAsync({ applicationId: app.id, body: {} });
      router.replace("/seller-registration");
    } catch(error) {
      setReopenError(
        getSellerErrorMessage(error, "Không thể rút hồ sơ. Vui lòng thử lại."),
      );
      void query.refetch();
      void status.refetch();
      throw error;
    }
  };
}
