import { useRef, useState } from "react";
import { useAuthStore } from "@/features/auth";
import { useSellerStatus } from "../../seller-status/hooks/use-seller-status";
import type { SellerApplication } from "../schemas/seller-application.schema";
import type { SellerOnboardingConfig } from "../schemas/seller-onboarding.schema";
import type { SellerRegistrationValues } from "../schemas/seller-registration.schema";
import { addressBody, legalTypes, toSellerLegal } from "../utils/seller-form-mapping";
import { useSellerApplication } from "./use-seller-application";
import { useCreateSellerApplication } from "./use-create-seller-application";
import { useSaveSellerShop, useSaveSellerLegal, useSaveSellerContact } from "./use-save-seller-application";
import { useSellerApplicationValidation } from "./use-seller-application-validation";
import { useSubmitSellerApplication } from "./use-seller-application-actions";
import { SellerValidationFailure } from "../utils/seller-validation-errors";

export function useSellerDraft(initial: SellerApplication | undefined, config: SellerOnboardingConfig) {
  const [id, setId] = useState(initial?.id);
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const session = useAuthStore(s => s.session);
  const status = useSellerStatus();
  const detail = useSellerApplication(id);
  const create = useCreateSellerApplication();
  const shop = useSaveSellerShop();
  const legal = useSaveSellerLegal();
  const contact = useSaveSellerContact();
  const validation = useSellerApplicationValidation(id, false);
  const submit = useSubmitSellerApplication();
  const application = detail.data ?? initial;

  async function save(step: number, values: SellerRegistrationValues, token?: string) {
    if (step === 2) return;
    if (step === 1 && !application) {
      const current = await status.refetch();
      if (current.error) throw current.error;
      if (current.data?.nextAction !== "START_APPLICATION") {
        throw new Error("Đã có hồ sơ hoặc trạng thái đăng ký thay đổi. Vui lòng quay lại Hồ sơ và mở lại.");
      }
      const created = await create.mutateAsync({ shopName: values.name.trim() });
      setId(created.id);
      return;
    }
    if (!application) throw new Error("Vui lòng lưu tên cửa hàng trước.");
    if (!["DRAFT", "CHANGES_REQUIRED"].includes(application.status)) throw new Error("Hồ sơ hiện không thể chỉnh sửa.");
    const applicationId = application.id;
    const expectedRevision = application.revision;
    if (step === 1) await shop.mutateAsync({ applicationId, body: { expectedRevision, name: values.name.trim() } });
    if (step === 3) {
      const body = toSellerLegal(values, expectedRevision);
      if (!config.legalTypes.includes(body.legalType)) throw new Error("Loại hình kinh doanh hiện không được hỗ trợ.");
      if (body.legalType === "BUSINESS" && body.legalInfo.enterpriseType && !config.enterpriseTypes.includes(body.legalInfo.enterpriseType)) throw new Error("Loại hình doanh nghiệp hiện không được hỗ trợ.");
      await legal.mutateAsync({ applicationId, body });
    }
    if (step === 4) await contact.mutateAsync({ applicationId, body: {
      expectedRevision, source: values.useOtherContact ? "OTHER" : "ACCOUNT",
      contactName: session?.userData?.name || values.fullName,
      email: values.useOtherContact ? values.alternateEmail.trim() : session?.userData?.email ?? "",
      phone: values.contactPhone.trim() || session?.phone || session?.userData?.phone || "",
      address: addressBody(values.address), emailVerificationToken: values.useOtherContact ? token : undefined,
    } });
  }

  async function checkAndSubmit(values: SellerRegistrationValues, hasLocalFiles: boolean) {
    if (!application) throw new Error("Vui lòng lưu hồ sơ trước.");
    const result = await validation.refetch();
    if (result.error) throw result.error;
    if (!result.data?.valid) throw new SellerValidationFailure(result.data?.errors);
    if (hasLocalFiles) throw new Error("Ảnh mới chọn chưa được tải lên. Bạn đã lưu được thông tin nháp; vui lòng gửi hồ sơ khi chức năng tải giấy tờ sẵn sàng.");
    if (application.legalType !== legalTypes[values.business as keyof typeof legalTypes]) throw new Error("Vui lòng lưu lại thông tin pháp lý.");
    const needed = new Set([...config.requiredDocuments[application.legalType], "IDENTITY_FRONT", "IDENTITY_BACK"]);
    if ([...needed].some(type => !application.documents?.some(d => d.type === type && d.mediaIds.length))) throw new Error("Hồ sơ còn thiếu giấy tờ đã tải lên.");
    return submit.mutateAsync({ applicationId: application.id, body: { expectedRevision: application.revision,
      termsAcceptance: { accepted: true, termsVersion: config.termsVersion, privacyPolicyVersion: config.privacyPolicyVersion } } });
  }

  async function run<T>(action: () => Promise<T>): Promise<T | undefined> {
    if (lock.current) return undefined;
    lock.current = true;
    setBusy(true);
    try { return await action(); }
    catch (error) { if (id) await detail.refetch(); throw error; }
    finally { lock.current = false; setBusy(false); }
  }
  return { busy, application, save, checkAndSubmit, run, validation: validation.data };
}
