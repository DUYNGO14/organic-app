import { useTranslation } from "react-i18next";
import { localizeContent } from "@/localization/content";
import { ConfirmModal, IconButton } from "@/components/common";
import { StackHeader } from "@/components/layout";
import { useAppColors } from "@/hooks/use-app-colors";
import { CircleHelp } from "lucide-react-native";
import { Text, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { SafeAreaView } from "react-native-safe-area-context";
import { SellerContactStep } from "@/features/seller/registration/components/SellerContactStep";
import { SellerIdentityStep } from "@/features/seller/registration/components/SellerIdentityStep";
import {
  SellerBusinessStep,
  SellerStoreStep,
} from "@/features/seller/registration/components/SellerIntroSteps";
import { DocumentGuide } from "@/features/seller/registration/components/SellerRegistrationDetails";
import { SellerRegistrationFooter } from "@/features/seller/registration/components/SellerRegistrationFooter";
import { useSellerRegistrationForm } from "@/features/seller/registration/hooks/use-seller-registration-form";
import type { SellerApplication } from "@/features/seller/contracts/seller-application.schema";
import type { SellerOnboardingConfig } from "@/features/seller/contracts/seller-onboarding.schema";

export default function SellerRegistrationScreen({
  initialApplication,
  config,
}: {
  initialApplication?: SellerApplication;
  config: SellerOnboardingConfig;
}) {
  useTranslation();
  const colors = useAppColors();
  const {
    exit,
    step,
    setStep,
    footerHeight,
    setFooterHeight,
    scrollRef,
    recordPosition,
    recordSection,
    control,
    form,
    contact,
    guide,
    setGuide,
    dialog,
    setDialog,
    showNotice,
    front,
    back,
    addPhoto,
    removePhoto,
    next,
    draft,
    accountPhone,
    accountEmail,
  } = useSellerRegistrationForm(initialApplication, config);
  return (
    <SafeAreaView className="flex-1 bg-canvas">
      <StackHeader
        title={localizeContent("uiText.verification", "Xác minh")}
        onBack={exit.requestExit}
        rightAction={
          <IconButton
            label={localizeContent("uiText.help", "Trợ giúp")}
            icon={<CircleHelp color={colors.primary} size={23} />}
            onPress={() =>
              showNotice(
                "Hỗ trợ đăng ký",
                "Liên hệ đội ngũ ADIGO để được hướng dẫn.",
              )
            }
          />
        }
      />
      <Text className="px-4 py-2 font-vietnam text-body-sm text-muted">{localizeContent("\n        Thông tin và giấy tờ được lưu khi bạn bấm Tiếp tục ở bước CCCD.\n      ")}</Text>
      <KeyboardAwareScrollView
        pointerEvents={draft.busy ? "none" : "auto"}
        ref={scrollRef}
        key={step}
        style={{ flex: 1 }}
        bottomOffset={footerHeight + 16}
        extraKeyboardSpace={footerHeight}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 24 }}
      >
        <View className="my-5 flex-row items-center gap-2">
          {[1, 2, 3, 4].map((n) => (
            <View
              key={n}
              className={`h-1.5 flex-1 rounded-full ${n <= Math.min(step, 4) ? "bg-primary" : "bg-surface-container-high"}`}
            />
          ))}
          <Text className="ml-1 font-vietnam text-label-md text-primary">
            {step}{localizeContent("/4 Bước\n          ")}</Text>
        </View>
        {draft.application?.documents?.length ? (
          <Text className="font-vietnam text-body-sm text-muted">{localizeContent("\n            Hồ sơ đã lưu ")}{draft.application.documents.length}{localizeContent(" nhóm giấy tờ.\n          ")}</Text>
        ) : null}
        <>
            <Text className="mb-5 font-vietnam text-headline-md text-ink">
              {localizeContent(
                [
                  "Tên cửa hàng",
                  "Chọn loại hình kinh doanh",
                  "Giấy tờ tùy thân (CCCD)",
                  "Thông tin liên hệ bổ sung",
                ][step - 1] ?? ""
              )}
            </Text>
            {step === 1 ? (
              <SellerStoreStep
                control={control}
                name={form.name}
                onFieldPosition={(y) => {
                  recordPosition("name", y);
                }}
              />
            ) : null}
            {step === 2 ? (
              <SellerBusinessStep
                control={control}
                business={form.business}
                config={config}
                onBusinessPosition={(y) => {
                  recordPosition("business", y);
                }}
                onFieldPosition={(key, y) => {
                  recordPosition(key, y);
                }}
              />
            ) : null}
            {step === 3 ? (
              <SellerIdentityStep
                control={control}
                front={front?.uri ?? null}
                back={back?.uri ?? null}
                frontSaved={Boolean(front?.mediaId)}
                backSaved={Boolean(back?.mediaId)}
                onAddPhoto={(side, source) => {
                  void addPhoto(side, source);
                }}
                onRemovePhoto={removePhoto}
                onShowGuide={setGuide}
                onAddressFocus={() => {
                  setTimeout(
                    () => scrollRef.current?.assureFocusedInputVisible(),
                    300,
                  );
                }}
                onSectionPosition={(y) => {
                  recordSection("identity", y);
                }}
                onFieldPosition={(key, y) => {
                  recordPosition(key, y);
                }}
              />
            ) : null}
            {step === 4 ? (
              <SellerContactStep
                control={control}
                useOtherContact={form.useOtherContact}
                accountPhone={accountPhone}
                accountEmail={accountEmail}
                contact={contact}
                onSectionPosition={(y) => {
                  recordSection("contact", y);
                }}
                onFieldPosition={(key, y) => {
                  recordPosition(key, y);
                }}
              />
            ) : null}
        </>
      </KeyboardAwareScrollView>
      <SellerRegistrationFooter
        step={step}
        busy={draft.busy}
        blocked={
          draft.busy ||
          (step === 4 && form.useOtherContact && !contact.contactEmailVerified)
        }
        onPrevious={() => setStep((value) => Math.max(1, value - 1))}
        onNext={next}
        onHeight={setFooterHeight}
      />
      <ConfirmModal
        visible={exit.confirmExit}
        title={localizeContent("uiText.leaveRegistration", "Thoát đăng ký?")}
        message={localizeContent("uiText.savedStepsRemainInYourDraftUnsavedChangesAndFilesThatHaveNotBeenUploadedWillBeLostWhenYouLeave", "Các bước đã lưu vẫn được giữ trong bản nháp. Thay đổi chưa lưu và ảnh, tệp chưa tải lên sẽ không được giữ khi thoát.")}
        confirmLabel={localizeContent("uiText.exit", "Thoát")}
        cancelLabel={localizeContent("Ở lại")}
        showCancel
        onClose={exit.closeExit}
        onConfirm={exit.leave}
      />
      {guide ? (
        <DocumentGuide
          kind={guide === "front" ? "cccd-front" : "cccd-back"}
          onClose={() => setGuide(null)}
        />
      ) : null}
      <ConfirmModal
        visible={dialog !== null}
        title={dialog?.title ?? ""}
        message={dialog?.message}
        confirmLabel={dialog?.confirmLabel ?? "Đóng"}
        showCancel={dialog?.showCancel}
        cancelLabel={localizeContent("uiText.cancel", "Hủy")}
        onClose={() => setDialog(null)}
        onConfirm={dialog?.onConfirm ?? (() => {})}
      />
    </SafeAreaView>
  );
}
