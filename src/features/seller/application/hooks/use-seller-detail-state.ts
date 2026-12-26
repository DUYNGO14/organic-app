import { useSellerApplication } from "@/features/seller/application/hooks/use-seller-application";
import {
useCancelSellerApplication,
useReopenSellerApplication,
useSubmitSellerApplication,
} from "@/features/seller/application/hooks/use-seller-application-actions";
import { useSellerApplicationValidation } from "@/features/seller/application/hooks/use-seller-application-validation";
import { useSellerOnboardingConfig } from "@/features/seller/shared/hooks/use-seller-onboarding-config";
import { useSellerStatus } from "@/features/seller/shared/hooks/use-seller-status";
import { canResumeApplication } from "@/features/seller/shared/utils/seller-presentation";
import { sellerObjectIdSchema } from "@/features/seller/contracts/seller-onboarding.schema";
import { useAppColors } from "@/hooks/use-app-colors";
import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
export function useSellerDetailState() {
  useTranslation();
  const colors = useAppColors();
  const params = useLocalSearchParams<{ applicationId?: string }>();
  const parsed = sellerObjectIdSchema.safeParse(params.applicationId);
  const query = useSellerApplication(parsed.success ? parsed.data : undefined);
  const status = useSellerStatus();
  const app = query.data;
  const [activeTab, setActiveTab] = useState<"information" | "documents">(
    "information",
  );
  const [showTimeline, setShowTimeline] = useState(false);
  const [showSubmit, setShowSubmit] = useState(false);
  const [showReopen, setShowReopen] = useState(false);
  const [showCancel, setShowCancel] = useState(false);
  const [actionNotice, setActionNotice] = useState<{
    message: string;
    kind: "success" | "error";
  }>();
  const [reopenError, setReopenError] = useState<string>();
  const [cancelError, setCancelError] = useState<string>();
  const config = useSellerOnboardingConfig();
  const submit = useSubmitSellerApplication();
  const reopen = useReopenSellerApplication();
  const cancel = useCancelSellerApplication();
  const editable = Boolean(
    app &&
    !query.isError &&
    !status.isError &&
    canResumeApplication(status.data, app.id),
  );
  const validation = useSellerApplicationValidation(
    app?.id,
    editable,
    app?.revision,
  );
  const canReopen = Boolean(
    app &&
    !query.isError &&
    !status.isError &&
    app.status === "SUBMITTED" &&
    status.data?.application?.id === app.id &&
    status.data.application.status === "SUBMITTED",
  );
  const canCancel = Boolean(
    app &&
    !query.isError &&
    !status.isError &&
    ["SUBMITTED", "CHANGES_REQUIRED"].includes(app.status) &&
    status.data?.application?.id === app.id &&
    status.data.application.status === app.status,
  );
  const canSubmit =
    editable &&
    validation.isSuccess &&
    !validation.isFetching &&
    validation.data.valid;
  const applicationDocuments = app?.documents?.length
    ? app.documents
    : app?.approvedSnapshot?.documents;
  const documentCount =
    applicationDocuments?.reduce(
      (count, document) => count + document.mediaIds.length,
      0,
    ) ?? 0;
  return { colors, params, parsed, query, status, app, activeTab, setActiveTab, showTimeline, setShowTimeline, showSubmit, setShowSubmit, showReopen, setShowReopen, showCancel, setShowCancel, actionNotice, setActionNotice, reopenError, setReopenError, cancelError, setCancelError, config, submit, reopen, cancel, editable, validation, canReopen, canCancel, canSubmit, applicationDocuments, documentCount };
}
