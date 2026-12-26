import { ApplicationBadge } from "@/features/seller/shared/components/ApplicationBadge";
import { ApplicationDocuments } from "@/features/seller/application/components/ApplicationDocuments";
import { ApplicationInformation } from "@/features/seller/application/components/ApplicationInformation";
import { SellerNavigationRow } from "@/features/seller/shared/components/SellerNavigationRow";
import { SellerQueryState } from "@/features/seller/shared/components/SellerQueryState";
import type { useSellerDetail } from "@/features/seller/application/hooks/use-seller-detail";
import { sellerDate } from "@/features/seller/shared/utils/seller-presentation";
import { localizeContent } from "@/localization/content";
import { History,Info,Paperclip } from "lucide-react-native";
import { Pressable,Text,View } from "react-native";
export function SellerApplicationContent({ model }: { model: ReturnType<typeof useSellerDetail> }) {
  const { query, app, activeTab, setActiveTab, colors, documentCount, editable, validation, canSubmit, setShowTimeline, applicationDocuments } = model;
  if(!app) return null;
  return (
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
  );
}
