import { useTranslation } from "react-i18next";
import { localizeContent } from "@/localization/content";
import { FlashList } from "@shopify/flash-list";
import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { History, Info, Paperclip } from "lucide-react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StackHeader } from "@/components/layout/index";
import { ConfirmModal, PrimaryBtn } from "@/components/common/index";
import { useAppColors } from "@/hooks/use-app-colors";
import { getSellerErrorMessage } from "../../seller-errors";
import { useSellerApplication } from "../hooks/use-seller-application";
import { useSellerApplicationValidation } from "../hooks/use-seller-application-validation";
import { useSellerOnboardingConfig } from "../hooks/use-seller-onboarding-config";
import {
  useCancelSellerApplication,
  useReopenSellerApplication,
  useSubmitSellerApplication,
} from "../hooks/use-seller-application-actions";
import { sellerObjectIdSchema } from "../../contracts/seller-onboarding.schema";
import { useSellerStatus } from "../hooks/use-seller-status";
import { SellerQueryState } from "../components/SellerQueryState";
import { ApplicationBadge } from "../components/ApplicationBadge";
import { ApplicationInformation } from "../components/ApplicationInformation";
import { ApplicationDocuments } from "../components/ApplicationDocuments";
import { ApplicationTimelineSheet } from "../components/ApplicationTimelineSheet";
import { SellerNavigationRow } from "../components/SellerNavigationRow";
import { SellerSubmitModal } from "../components/SellerSubmitModal";
import { canResumeApplication, sellerDate } from "../utils/seller-presentation";

export default function SellerDetailScreen() {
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

  function openLegal(path: "/legal/terms" | "/legal/privacy") {
    setShowSubmit(false);
    setTimeout(() => router.push(path), 250);
  }

  async function confirmSubmit() {
    if (!app) return;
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
      if (latest.some((result) => result.error))
        throw latest.find((result) => result.error)?.error;
      if (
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
      if (!validationResult.data?.valid) {
        setActionNotice({
          message:
            "Hồ sơ chưa đủ điều kiện gửi. Vui lòng kiểm tra các mục cần bổ sung bên dưới.",
          kind: "error",
        });
        setShowSubmit(false);
        return;
      }
      if (!configResult.data)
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
    } catch (error) {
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
  }

  async function confirmReopen() {
    if (!app || !canReopen) {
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
    } catch (error) {
      setReopenError(
        getSellerErrorMessage(error, "Không thể rút hồ sơ. Vui lòng thử lại."),
      );
      void query.refetch();
      void status.refetch();
      throw error;
    }
  }

  async function confirmCancel() {
    if (!app || !canCancel) {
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
      if (detailResult.error) throw detailResult.error;
      if (statusResult.error) throw statusResult.error;
      if (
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
    } catch (error) {
      setCancelError(
        getSellerErrorMessage(error, "Không thể hủy hồ sơ. Vui lòng thử lại."),
      );
      void query.refetch();
      void status.refetch();
      throw error;
    }
  }
  return (
    <SafeAreaView className="flex-1 bg-canvas" edges={["top", "bottom"]}>
      <StackHeader
        title={localizeContent("uiText.applicationDetails", "Chi tiết hồ sơ")}
      />
      {!parsed.success ? (
        <SellerQueryState
          empty={localizeContent(
            "uiText.invalidApplicationId",
            "Mã hồ sơ không hợp lệ.",
          )}
        />
      ) : !app ? (
        <SellerQueryState
          loading={query.isPending}
          error={query.error}
          retry={() => void query.refetch()}
        />
      ) : (
        <FlashList
          data={[] as { id: string }[]}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 20 }}
          renderItem={() => null}
          refreshing={query.isRefetching || validation.isRefetching}
          onRefresh={() => {
            void query.refetch();
            void status.refetch();
            if (editable) void validation.refetch();
          }}
          ListHeaderComponent={
            <View className="gap-3">
              {query.isError ? (
                <SellerQueryState
                  error={query.error}
                  retry={() => void query.refetch()}
                />
              ) : null}
              <View className="gap-2 rounded-xl border border-card-border bg-surface p-3">
                <Text className="font-vietnam text-body-emphasis text-ink">
                  {localizeContent("Hồ sơ ")}
                  {app.code || app.id}
                </Text>
                <ApplicationBadge status={app.status} />
                <Text className="font-vietnam text-body-sm text-muted">
                  {app.isProfileUpdate
                    ? localizeContent(
                        "uiText.legalInformationUpdate",
                        "Cập nhật pháp lý",
                      )
                    : localizeContent(
                        "uiText.newRegistration",
                        "Đăng ký mới",
                      )}{" "}
                  ·{" "}
                  {app.submittedAt
                    ? localizeContent("uiText.submitted", "Gửi")
                    : localizeContent("uiText.created", "Tạo")}
                  {localizeContent(" ngày ")}
                  {sellerDate(app.submittedAt || app.createdAt)}
                </Text>
                {app.review?.reason ? (
                  <Text className="font-vietnam text-body-md text-warning">
                    {app.review.reason}
                  </Text>
                ) : null}
                {app.review?.issues?.map((issue, i) => (
                  <Text
                    key={i}
                    className="font-vietnam text-body-md text-danger"
                  >
                    {issue.message}
                  </Text>
                ))}
              </View>
              <View className="flex-row border-b border-border">
                <Pressable
                  accessibilityRole="tab"
                  accessibilityState={{ selected: activeTab === "information" }}
                  onPress={() => setActiveTab("information")}
                  className={`min-h-11 flex-1 flex-row items-center justify-center gap-2 border-b-2 ${activeTab === "information" ? "border-primary" : "border-transparent"}`}
                >
                  <Info
                    size={16}
                    color={
                      activeTab === "information"
                        ? colors.primary
                        : colors.muted
                    }
                  />
                  <Text
                    className={`font-vietnam text-label-md ${activeTab === "information" ? "text-primary" : "text-muted"}`}
                  >
                    {localizeContent("uiText.information", "Thông tin")}
                  </Text>
                </Pressable>
                <Pressable
                  accessibilityRole="tab"
                  accessibilityState={{ selected: activeTab === "documents" }}
                  onPress={() => setActiveTab("documents")}
                  className={`min-h-11 flex-1 flex-row items-center justify-center gap-2 border-b-2 ${activeTab === "documents" ? "border-primary" : "border-transparent"}`}
                >
                  <Paperclip
                    size={16}
                    color={
                      activeTab === "documents" ? colors.primary : colors.muted
                    }
                  />
                  <Text
                    className={`font-vietnam text-label-md ${activeTab === "documents" ? "text-primary" : "text-muted"}`}
                  >
                    {localizeContent("uiText.documents", "Giấy tờ")} (
                    {documentCount})
                  </Text>
                </Pressable>
              </View>
              {activeTab === "information" ? (
                <>
                  <ApplicationInformation app={app} section="general" />
                  {editable ? (
                    <View className="gap-2 rounded-xl bg-surface-soft p-4">
                      <Text className="font-vietnam text-title-sm text-ink">
                        {localizeContent(
                          "uiText.checkBeforeSubmitting",
                          "Kiểm tra trước khi gửi",
                        )}
                      </Text>
                      {validation.isPending || validation.isFetching ? (
                        <Text className="font-vietnam text-body-sm text-muted">
                          {localizeContent(
                            "uiText.checkingApplication",
                            "Đang kiểm tra hồ sơ...",
                          )}
                        </Text>
                      ) : null}
                      {validation.isError ? (
                        <SellerQueryState
                          error={validation.error}
                          retry={() => void validation.refetch()}
                        />
                      ) : null}
                      {validation.data &&
                      !validation.data.valid &&
                      !validation.isFetching &&
                      !validation.isError ? (
                        <>
                          <Text className="font-vietnam text-body-md text-muted">
                            {localizeContent(
                              "uiText.completeTheFollowingItemsBeforeSubmitting",
                              "Bổ sung các mục sau để gửi xét duyệt:",
                            )}
                          </Text>
                          {validation.data.errors.map((issue, index) => (
                            <Text
                              key={`${issue.code}-${index}`}
                              className="font-vietnam text-body-md text-danger"
                            >
                              • {localizeContent(issue.message)}
                            </Text>
                          ))}
                        </>
                      ) : null}
                      {canSubmit ? (
                        <Text className="font-vietnam text-body-md text-primary">
                          {localizeContent(
                            "uiText.yourApplicationIsReadyToSubmitForReview",
                            "Hồ sơ đã đủ điều kiện gửi xét duyệt.",
                          )}
                        </Text>
                      ) : null}
                    </View>
                  ) : null}
                  <SellerNavigationRow
                    icon={History}
                    title={localizeContent(
                      "uiText.viewProgress",
                      "Xem tiến trình",
                    )}
                    subtitle={localizeContent(
                      "uiText.trackApplicationUpdates",
                      "Theo dõi các cập nhật của hồ sơ",
                    )}
                    onPress={() => setShowTimeline(true)}
                  />
                </>
              ) : (
                <View className="gap-3">
                  <ApplicationInformation app={app} section="contact" />
                  <ApplicationDocuments
                    applicationId={app.id}
                    documents={applicationDocuments}
                  />
                </View>
              )}
            </View>
          }
        />
      )}
      {actionNotice ? (
        <Text
          accessibilityRole="alert"
          className={`border-t border-border bg-surface px-4 pt-3 font-vietnam text-body-md ${actionNotice.kind === "error" ? "text-danger" : "text-primary"}`}
        >
          {localizeContent(actionNotice.message)}
        </Text>
      ) : null}
      {editable ? (
        <View className="flex-row gap-2 border-t border-border bg-surface p-4">
          <PrimaryBtn
            title={localizeContent("uiText.continueEditing", "Chỉnh sửa")}
            variant="secondary"
            className="min-h-11 flex-1 px-2 py-2"
            labelClassName="text-label-sm"
            onPress={() => router.push("/seller-registration")}
          />
          <PrimaryBtn
            title={localizeContent(
              "uiText.submitForReview",
              "Gửi hồ sơ xét duyệt",
            )}
            disabled={!canSubmit}
            variant={canSubmit ? "primary" : "secondary"}
            className="min-h-11 flex-1 px-2 py-2"
            labelClassName="text-label-sm"
            onPress={() => {
              setActionNotice(undefined);
              setShowSubmit(true);
            }}
          />
        </View>
      ) : null}
      {canReopen ? (
        <View className="border-t border-border bg-surface p-4">
          <PrimaryBtn
            fullWidth
            title={localizeContent(
              "uiText.withdrawToEdit",
              "Rút hồ sơ để chỉnh sửa",
            )}
            variant="secondary"
            onPress={() => {
              setReopenError(undefined);
              setShowReopen(true);
            }}
          />
        </View>
      ) : null}
      {canCancel ? (
        <View className="border-t border-border bg-surface px-4 pb-4 pt-2">
          <PrimaryBtn
            fullWidth
            variant="danger"
            title={
              app?.isProfileUpdate
                ? localizeContent("uiText.cancelUpdate", "Hủy bản cập nhật")
                : localizeContent("uiText.cancelApplication", "Hủy hồ sơ")
            }
            onPress={() => {
              setCancelError(undefined);
              setShowCancel(true);
            }}
          />
        </View>
      ) : null}
      <SellerSubmitModal
        visible={showSubmit && Boolean(app)}
        applicationCode={app?.code || app?.id || ""}
        onClose={() => setShowSubmit(false)}
        onConfirm={confirmSubmit}
        onOpenTerms={() => openLegal("/legal/terms")}
        onOpenPrivacy={() => openLegal("/legal/privacy")}
      />
      <ConfirmModal
        visible={showReopen}
        title={localizeContent(
          "uiText.withdrawThisApplicationToEditIt",
          "Rút hồ sơ để chỉnh sửa?",
        )}
        message={localizeContent(
          "uiText.theApplicationWillReturnToDraftYouWillNeedToSubmitItAgainAfterEditing",
          "Hồ sơ sẽ trở lại bản nháp. Bạn cần gửi lại sau khi chỉnh sửa.",
        )}
        confirmLabel={localizeContent(
          "uiText.withdrawApplication",
          "Rút hồ sơ",
        )}
        cancelLabel={localizeContent("uiText.keepApplication", "Giữ hồ sơ")}
        errorMessage={reopenError}
        onClose={() => setShowReopen(false)}
        onConfirm={confirmReopen}
      />
      <ConfirmModal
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
      />
      {showTimeline && app ? (
        <ApplicationTimelineSheet
          app={app}
          onClose={() => setShowTimeline(false)}
        />
      ) : null}
    </SafeAreaView>
  );
}
