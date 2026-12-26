import { useRef, useState } from "react";
import { useAuthStore } from "@/features/auth/public";
import { useSellerStatus } from "@/features/seller/shared/hooks/use-seller-status";
import type { SellerApplication } from "@/features/seller/contracts/seller-application.schema";
import type { SellerOnboardingConfig } from "@/features/seller/contracts/seller-onboarding.schema";
import type { SellerRegistrationValues } from "@/features/seller/registration/schemas/seller-registration.schema";
import { addressBody, toSellerLegal } from "@/features/seller/registration/utils/seller-form-mapping";
import { useSellerApplication } from "@/features/seller/application/hooks/use-seller-application";
import { useCreateSellerApplication } from "@/features/seller/application/hooks/use-create-seller-application";
import { useSaveSellerShop, useSaveSellerLegal, useSaveSellerContact } from "@/features/seller/application/hooks/use-save-seller-application";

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
    if (step === 1 && values.name.trim() !== application.shopInfo?.name?.trim()) {
      await shop.mutateAsync({ applicationId, body: { name: values.name.trim() } });
    }
    if (step === 3) {
      const body = toSellerLegal(values);
      if (!config.legalTypes.includes(body.legalType)) throw new Error("Loại hình kinh doanh hiện không được hỗ trợ.");
      if (body.legalType === "BUSINESS" && body.legalInfo.enterpriseType && !config.enterpriseTypes.includes(body.legalInfo.enterpriseType)) throw new Error("Loại hình doanh nghiệp hiện không được hỗ trợ.");
      return legal.mutateAsync({ applicationId, body });
    }
    if (step === 4) await contact.mutateAsync({ applicationId, body: {
      source: values.useOtherContact ? "OTHER" : "ACCOUNT",
      contactName: session?.userData?.name || values.fullName,
      email: values.useOtherContact ? values.alternateEmail.trim() : session?.userData?.email ?? "",
      phone: values.contactPhone.trim() || session?.phone || session?.userData?.phone || "",
      address: addressBody(values.address), emailVerificationToken: values.useOtherContact ? token : undefined,
    } });
  }

  async function run<T>(action: () => Promise<T>): Promise<T | undefined> {
    if (lock.current) return undefined;
    lock.current = true;
    setBusy(true);
    try { return await action(); }
    catch (error) { if (id) await detail.refetch(); throw error; }
    finally { lock.current = false; setBusy(false); }
  }
  return { busy, application, save, run };
}
