import { useAuthStore } from "@/features/auth/public";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRef, useState, type ComponentRef } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Linking } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-controller";
import { getSellerErrorMessage } from "@/features/seller/shared/utils/seller-errors";
import { useSellerContactVerification } from "@/features/seller/registration/hooks/use-seller-contact-verification";
import { useSellerIdentityPhotos } from "@/features/seller/registration/hooks/use-seller-identity-photos";
import { useSellerDocumentUploads } from "@/features/seller/registration/hooks/use-seller-document-uploads";
import { useSellerDraft } from "@/features/seller/registration/hooks/use-seller-draft";
import { useSellerExit } from "@/features/seller/registration/hooks/use-seller-exit";
import { toSellerForm } from "@/features/seller/registration/utils/seller-form-mapping";
import { sellerStepFields } from "@/features/seller/registration/utils/seller-step-fields";
import { sellerFieldErrors } from "@/features/seller/registration/utils/seller-validation-errors";
import { sellerContactStepIssue } from "@/features/seller/registration/utils/seller-contact-step-guard";
import { emptySellerRegistrationForm } from "@/features/seller/registration/schemas/seller-registration.defaults";
import { sellerRegistrationSchema, type SellerRegistrationValues } from "@/features/seller/registration/schemas/seller-registration.schema";
import type { SellerApplication } from "@/features/seller/contracts/seller-application.schema";
import type { SellerOnboardingConfig } from "@/features/seller/contracts/seller-onboarding.schema";
type SellerDialog = { title: string; message: string; confirmLabel: string; showCancel?: boolean; onConfirm?: () => void | Promise<void> };
export function useSellerRegistrationForm(initialApplication: SellerApplication | undefined, config: SellerOnboardingConfig) {
  const session = useAuthStore((state) => state.session);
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
  const documentUploads = useSellerDocumentUploads(config);
  const [guide, setGuide] = useState<"front" | "back" | null>(null);
  const [dialog, setDialog] = useState<SellerDialog | null>(null);
  const showNotice = (title: string, message: string) => setDialog({ title, message, confirmLabel: "Đóng", showCancel: false });
  const { front, back, addPhoto, removePhoto, markSaved: markPhotoSaved } = useSellerIdentityPhotos(
    showNotice,
    () => setDialog({
      title: "Cần cấp quyền",
      message: "Hãy mở cài đặt để cho phép ADIGO dùng camera chụp CCCD.",
      confirmLabel: "Mở cài đặt",
      onConfirm: () => Linking.openSettings(),
    }),
    initialApplication,
    config,
  );
  const savedFrontId = draft.application?.documents?.find((document) => document.type === "IDENTITY_FRONT")?.mediaIds[0] ?? null;
  const savedBackId = draft.application?.documents?.find((document) => document.type === "IDENTITY_BACK")?.mediaIds[0] ?? null;
  const hasDocumentChanges = Boolean(
    (front?.mediaId ?? null) !== savedFrontId ||
    (back?.mediaId ?? null) !== savedBackId ||
    (front && !front.mediaId) || (back && !back.mediaId) ||
    form.certificates.some((file) => !file.mediaId),
  );
  const exit = useSellerExit({
    getValues: methods.getValues, busy: draft.busy, hasApplication: Boolean(draft.application),
    hasLocalFiles: hasDocumentChanges, completed: false,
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
    const contactIssue = step === 4 ? sellerContactStepIssue({
      useOtherContact: form.useOtherContact,
      contactPhone: form.contactPhone,
      accountPhone,
      accountEmail,
      contactEmailVerified: contact.contactEmailVerified,
    }) : null;
    if (contactIssue?.kind === "phone") {
      setError("contactPhone", { type: "manual", message: contactIssue.message });
      focusFirstError(["contactPhone"]);
      return;
    }
    if (contactIssue?.kind === "notice") {
      showNotice(contactIssue.title, contactIssue.message);
      return;
    }
    try {
      await draft.run(async () => {
        const values = methods.getValues();
        await draft.save(step, values, contact.verificationToken);
        if (step === 3) {
          const applicationId = draft.application?.id;
          if (!applicationId) throw new Error("Vui lòng lưu tên cửa hàng trước.");
          await documentUploads.save(applicationId, values, { front, back }, (index, mediaId) => {
            const certificates = methods.getValues("certificates").slice();
            certificates[index] = { ...certificates[index], mediaId };
            methods.setValue("certificates", certificates);
          }, markPhotoSaved);
        }
        exit.markSaved(step, methods.getValues());
        if (step === 4) {
          const applicationId = draft.application?.id;
          if (!applicationId) throw new Error("Không tìm thấy hồ sơ vừa lưu.");
          exit.openDetail(applicationId);
        } else setStep(value => Math.min(value + 1, 4));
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
  return { exit, step, setStep, footerHeight, setFooterHeight, scrollRef, recordPosition, recordSection, methods, control, form, contact, guide, setGuide, dialog, setDialog, showNotice, front, back, addPhoto, removePhoto, next, draft, accountPhone, accountEmail };
}
