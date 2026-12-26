import { ConfirmModal,PrimaryBtn } from "@/components/common";
import { StackHeader } from "@/components/layout";
import { ApplicationTimelineSheet } from "@/features/seller/application/components/ApplicationTimelineSheet";
import { SellerApplicationContent } from "@/features/seller/application/components/SellerApplicationContent";
import { SellerCancelApplicationModal } from "@/features/seller/application/components/SellerCancelApplicationModal";
import { SellerQueryState } from "@/features/seller/shared/components/SellerQueryState";
import { SellerSubmitModal } from "@/features/seller/application/components/SellerSubmitModal";
import { useSellerDetail } from "@/features/seller/application/hooks/use-seller-detail";
import { localizeContent } from "@/localization/content";
import { FlashList } from "@shopify/flash-list";
import { router } from "expo-router";
import { Text,View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function SellerDetailScreen() {
  const model = useSellerDetail();
  const { parsed, app, query, validation, status, editable, canSubmit, setShowTimeline, actionNotice, setActionNotice, setShowSubmit, canReopen, setReopenError, setShowReopen, canCancel, setCancelError, setShowCancel, showSubmit, confirmSubmit, openLegal, showReopen, reopenError, confirmReopen, showTimeline } = model;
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
            if(editable) void validation.refetch();
          }}
          ListHeaderComponent={<SellerApplicationContent model={model} />}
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
      <SellerCancelApplicationModal model={model} />
      {showTimeline && app ? (
        <ApplicationTimelineSheet
          app={app}
          onClose={() => setShowTimeline(false)}
        />
      ) : null}
    </SafeAreaView>
  );
}
