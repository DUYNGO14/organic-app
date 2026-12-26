import { useSellerDetailState } from "@/features/seller/application/hooks/use-seller-detail-state";
import { createConfirmCancel } from "@/features/seller/application/utils/detail-actions/confirm-cancel";
import { createConfirmReopen } from "@/features/seller/application/utils/detail-actions/confirm-reopen";
import { createConfirmSubmit } from "@/features/seller/application/utils/detail-actions/confirm-submit";
import { createOpenLegal } from "@/features/seller/application/utils/detail-actions/open-legal";
export function useSellerDetail() {
  const state = useSellerDetailState();
  const { colors, params, parsed, query, status, app, activeTab, setActiveTab, showTimeline, setShowTimeline, showSubmit, setShowSubmit, showReopen, setShowReopen, showCancel, setShowCancel, actionNotice, setActionNotice, reopenError, setReopenError, cancelError, setCancelError, config, submit, reopen, cancel, editable, validation, canReopen, canCancel, canSubmit, applicationDocuments, documentCount } = state;
  const openLegal = createOpenLegal({ setShowSubmit });
  const confirmSubmit = createConfirmSubmit({ query, status, app, setShowSubmit, setActionNotice, config, submit, validation });
  const confirmReopen = createConfirmReopen({ query, status, app, setReopenError, reopen, canReopen });
  const confirmCancel = createConfirmCancel({ query, status, app, setActionNotice, setCancelError, cancel, canCancel });
  return { colors, params, parsed, query, status, app, activeTab, setActiveTab, showTimeline, setShowTimeline, showSubmit, setShowSubmit, showReopen, setShowReopen, showCancel, setShowCancel, actionNotice, setActionNotice, reopenError, setReopenError, cancelError, setCancelError, config, submit, reopen, cancel, editable, validation, canReopen, canCancel, canSubmit, applicationDocuments, documentCount, openLegal, confirmSubmit, confirmReopen, confirmCancel };
}
