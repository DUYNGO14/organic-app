import { useAuthStore } from "@/features/auth";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRef, useState, type ComponentRef } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Linking } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { getSellerErrorMessage } from "../../seller-errors";
import { useSellerContactVerification } from "./use-seller-contact-verification";
import { useSellerIdentityPhotos } from "./use-seller-identity-photos";
import { useSellerDraft } from "./use-seller-draft";
import { useSellerExit } from "./use-seller-exit";
import { toSellerForm } from "../utils/seller-form-mapping";
import { sellerStepFields } from "../utils/seller-step-fields";
import { sellerFieldErrors } from "../utils/seller-validation-errors";
import { emptySellerRegistrationForm } from "../schemas/seller-registration.defaults";
import { sellerRegistrationSchema, type SellerRegistrationValues } from "../schemas/seller-registration.schema";
import type { SellerApplication } from "../schemas/seller-application.schema";
import type { SellerOnboardingConfig } from "../schemas/seller-onboarding.schema";
type SellerDialog = { title: string; message: string; confirmLabel: string; showCancel?: boolean; onConfirm?: () => void | Promise<void> };
export function useSellerRegistrationForm(initialApplication: SellerApplication | undefined, config: SellerOnboardingConfig) {
  const session = useAuthStore((state) => state.session);
  const accountName = session?.userData?.name?.trim() || "Chưa có họ tên";
  const accountPhone = session?.phone?.trim() || session?.userData?.phone?.trim() || "";
  const accountEmail = session?.userData?.email?.trim() || "";
  const [step, setStep] = useState(1);
  const [footerHeight, setFooterHeight] = useState(0);
  const scrollRef = useRef<ComponentRef<typeof KeyboardAwareScrollView>>(null);
  const positions = useRef<Partial<Record<keyof SellerRegistrationValues, number>>>({});
  const sectionPositions = useRef({ identity: 0, contact: 0 });
  const methods = useForm<SellerRegistrationValues>({
    resolver: zodResolver(sellerRegistrationSchema),
    mode: "onTouched",
    reValidateMode: "onChange",
    defaultValues: toSellerForm(initialApplication),
  });
  const { control, trigger, getFieldState, setFocus, setError } = methods;
  const form = { ...emptySellerRegistrationForm, ...useWatch({ control }) };
  const contact = useSellerContactVerification(methods, initialApplication?.contactInfo);
  const draft = useSellerDraft(initialApplication, config);
  const [guide, setGuide] = useState<"front" | "back" | null>(null);
  const [confirmed, setConfirmed] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [dialog, setDialog] = useState<SellerDialog | null>(null);
  const showNotice = (title: string, message: string) => setDialog({ title, message, confirmLabel: "Đóng", showCancel: false });
  const { front, back, addPhoto, removePhoto } = useSellerIdentityPhotos(
    showNotice,
    () => setDialog({
      title: "Cần cấp quyền",
      message: "Hãy mở cài đặt để cho phép ADIGO dùng camera chụp CCCD.",
      confirmLabel: "Mở cài đặt",
      onConfirm: () => Linking.openSettings(),
    }),
  );
  const exit = useSellerExit({
    getValues: methods.getValues, busy: draft.busy, hasApplication: Boolean(draft.application),
    hasLocalFiles: Boolean(front || back || form.certificates.length), completed: step === 6,
  });
  const focusFirstError = (fields: readonly (keyof SellerRegistrationValues)[]) => {
    const first = fields.find((field) => getFieldState(field).invalid);
    if (!first) return;
    const sectionOffset =
      step === 3
        ? sectionPositions.current.identity
        : step === 4
          ? sectionPositions.current.contact
          : 0;
    const businessOffset =
      step === 2 && first !== "business"
        ? (positions.current.business ?? 0)
        : 0;
    scrollRef.current?.scrollTo({
      y: Math.max(
        0,
        (positions.current[first] ?? 0) + businessOffset + sectionOffset - 16,
      ),
      animated: true,
    });
    setTimeout(() => setFocus(first), 250);
  };

  async function next() {
    if (draft.busy) return;
    const fields = sellerStepFields(step, form.business);
    if (!(await trigger(fields))) return focusFirstError(fields);
    if (
      step === 4 &&
      !form.useOtherContact &&
      !accountPhone &&
      !form.contactPhone.trim()
    ) {
      setError("contactPhone", {
        type: "manual",
        message: "Vui lòng nhập số điện thoại liên hệ",
      });
      focusFirstError(["contactPhone"]);
      return;
    }
    if (step === 4 && !form.useOtherContact && !accountEmail) {
      showNotice(
        "Thiếu email tài khoản",
        "Tài khoản hiện tại chưa có email liên hệ. Vui lòng cập nhật hồ sơ trước khi đăng ký bán hàng.",
      );
      return;
    }
    if (step === 4 && form.useOtherContact && !contact.contactEmailVerified) {
      showNotice(
        "Email chưa được xác minh",
        "Vui lòng gửi mã và xác minh email liên hệ trước khi tiếp tục.",
      );
      return;
    }
    if (step === 4 && !agreed) {
      showNotice(
        "Chưa đồng ý điều khoản",
        "Vui lòng đọc và đồng ý với điều khoản trước khi tiếp tục.",
      );
      return;
    }
    try {
      await draft.run(async () => {
        const values = methods.getValues();
        await draft.save(step, values, contact.verificationToken);
        exit.markSaved(step, values);
        setStep(value => Math.min(value + 1, 5));
      });
    } catch (error) { reportError(error); }
  }

  async function submit() {
    if (!confirmed || draft.busy) return;
    try {
      await draft.run(async () => {
        await draft.checkAndSubmit(methods.getValues(), Boolean(front || back || form.certificates.length));
        setStep(6);
      });
    } catch (error) { reportError(error); }
  }

  function reportError(error: unknown) {
    const errors = sellerFieldErrors(error);
    errors.forEach(({ field, message }) => setError(field, { type: "server", message }));
    if (errors[0]) {
      setStep(errors[0].step);
      setTimeout(() => { setFocus(errors[0].field); scrollRef.current?.assureFocusedInputVisible(); }, 350);
    }
    showNotice("Chưa thể hoàn tất", getSellerErrorMessage(error, "Vui lòng kiểm tra lại hồ sơ."));
  }

  const recordPosition = (key: keyof SellerRegistrationValues, y: number) => { positions.current[key] = y; };
  const recordSection = (key: "identity" | "contact", y: number) => { sectionPositions.current[key] = y; };
  return { exit, step, setStep, footerHeight, setFooterHeight, scrollRef, recordPosition, recordSection, methods, control, form, contact, guide, setGuide, confirmed, setConfirmed, agreed, setAgreed, dialog, setDialog, showNotice, front, back, addPhoto, removePhoto, next, submit, draft, accountName, accountPhone, accountEmail };
}
