import { ConfirmModal, IconButton } from "@/components/common";
import { StackHeader } from "@/components/layout";
import { useAppColors } from "@/hooks/use-app-colors";
import { CircleHelp } from "lucide-react-native";
import { Text, View } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { SafeAreaView } from "react-native-safe-area-context";
import { SellerContactStep } from "../components/SellerContactStep";
import { SellerIdentityStep } from "../components/SellerIdentityStep";
import {
  SellerBusinessStep,
  SellerStoreStep,
} from "../components/SellerIntroSteps";
import { DocumentGuide } from "../components/SellerRegistrationDetails";
import { SellerRegistrationFooter } from "../components/SellerRegistrationFooter";
import { SellerRegistrationReview } from "../components/SellerRegistrationReview";
import { SellerRegistrationSuccess } from "../components/SellerRegistrationSuccess";
import { useSellerRegistrationForm } from "../hooks/use-seller-registration-form";
import type { SellerApplication } from "../schemas/seller-application.schema";
import type { SellerOnboardingConfig } from "../schemas/seller-onboarding.schema";

export default function SellerRegistrationScreen({
  initialApplication,
  config,
}: {
  initialApplication?: SellerApplication;
  config: SellerOnboardingConfig;
}) {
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
    methods,
    control,
    form,
    contact,
    guide,
    setGuide,
    confirmed,
    setConfirmed,
    agreed,
    setAgreed,
    dialog,
    setDialog,
    showNotice,
    front,
    back,
    addPhoto,
    removePhoto,
    next,
    submit,
    draft,
    accountName,
    accountPhone,
    accountEmail,
  } = useSellerRegistrationForm(initialApplication, config);
  if (step === 6)
    return <SellerRegistrationSuccess code={draft.application?.code} />;

  const review = step === 5;
  return (
    <SafeAreaView className="flex-1 bg-canvas">
      <StackHeader
        title={review ? "Xem lại hồ sơ" : "Xác minh"}
        onBack={exit.requestExit}
        rightAction={
          <IconButton
            label="Trợ giúp"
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
      <Text className="px-4 py-2 font-vietnam text-body-sm text-muted">
        Thông tin được lưu khi tiếp tục. Ảnh mới chọn chưa được tải lên; có thể
        bổ sung giấy tờ sau.
      </Text>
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
            {review ? "Hoàn tất 4/4" : `${step}/4 Bước`}
          </Text>
        </View>
        {draft.application?.documents?.length ? (
          <Text className="font-vietnam text-body-sm text-muted">
            Hồ sơ đã có {draft.application.documents.length} nhóm giấy tờ trên
            hệ thống. Xem ảnh đang chờ tích hợp.
          </Text>
        ) : null}
        {review ? (
          <SellerRegistrationReview
            form={methods.getValues()}
            accountName={accountName}
            accountPhone={accountPhone}
            accountEmail={accountEmail}
            front={front}
            back={back}
            onEdit={(value) => {
              if (!draft.busy) setStep(value);
            }}
          />
        ) : (
          <>
            <Text className="mb-5 font-vietnam text-headline-md text-ink">
              {
                [
                  "Tên cửa hàng",
                  "Chọn loại hình kinh doanh",
                  "Giấy tờ tùy thân (CCCD)",
                  "Thông tin liên hệ bổ sung",
                ][step - 1]
              }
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
                front={front}
                back={back}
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
                agreed={agreed}
                onAgreedChange={setAgreed}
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
        )}
      </KeyboardAwareScrollView>
      <SellerRegistrationFooter
        step={step}
        busy={draft.busy}
        confirmed={confirmed}
        setConfirmed={setConfirmed}
        blocked={
          draft.busy ||
          (review && !confirmed) ||
          (step === 4 && form.useOtherContact && !contact.contactEmailVerified)
        }
        onPrevious={() => setStep((value) => Math.max(1, value - 1))}
        onNext={review ? submit : next}
        onExit={exit.requestExit}
        onHeight={setFooterHeight}
      />
      <ConfirmModal
        visible={exit.confirmExit}
        title="Thoát đăng ký?"
        message="Các bước đã lưu vẫn được giữ trong bản nháp. Thay đổi chưa lưu và ảnh, tệp chưa tải lên sẽ không được giữ khi thoát."
        confirmLabel="Thoát"
        cancelLabel="Ở lại chỉnh sửa"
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
        cancelLabel="Hủy"
        onClose={() => setDialog(null)}
        onConfirm={dialog?.onConfirm ?? (() => {})}
      />
    </SafeAreaView>
  );
}
