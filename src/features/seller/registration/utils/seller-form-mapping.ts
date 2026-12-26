import { format, parseISO, isValid } from "date-fns";
import type { SellerApplication } from "@/features/seller/contracts/seller-application.schema";
import type { SaveSellerLegal } from "@/features/seller/contracts/seller-application-requests.schema";
import { emptySellerRegistrationForm } from "@/features/seller/registration/schemas/seller-registration.defaults";
import type { SellerRegistrationValues as Values } from "@/features/seller/registration/schemas/seller-registration.schema";

export const legalTypes = { "Cá nhân": "INDIVIDUAL", "Hộ kinh doanh": "HOUSEHOLD", "Doanh nghiệp": "BUSINESS" } as const;
export const enterpriseTypes = { TNHH_MTV: "LLC_SINGLE_MEMBER", TNHH_2TV: "LLC_MULTI_MEMBER", CO_PHAN: "JOINT_STOCK", HOP_DANH: "PARTNERSHIP", TU_NHAN: "PRIVATE_ENTERPRISE", OTHER: "OTHER" } as const;
export const addressBody = (value: string) => ({ countryCode: "VN", addressLine: value.trim(), fullAddress: value.trim() });
const date = (value?: string | null) => { const parsed = value ? parseISO(value) : null; return parsed && isValid(parsed) ? parsed : null; };
export function toSellerForm(app?: SellerApplication): Values {
  const legal = app?.legalInfo;
  const identity = legal && ("identity" in legal ? legal.identity : legal.owner);
  const business = legal && !("identity" in legal) ? legal : undefined;
  return {
    ...emptySellerRegistrationForm, name: app?.shopInfo?.name ?? "",
    certificates: app?.documents?.find((document) => document.type === "HOUSEHOLD_REGISTRATION" || document.type === "BUSINESS_REGISTRATION")?.mediaIds.map((mediaId, index) => ({
      mediaId, name: `Giấy chứng nhận đã lưu ${index + 1}`,
    })) ?? [],
    business: Object.entries(legalTypes).find(([, value]) => value === app?.legalType)?.[0] ?? "Cá nhân",
    legalName: business?.legalName ?? "", registrationNumber: business?.registrationNumber ?? "",
    registeredAddress: business?.registeredAddress?.fullAddress ?? business?.registeredAddress?.addressLine ?? "",
    registrationDate: date(business?.registeredAt), taxCode: business?.taxCode ?? "",
    companyType: Object.entries(enterpriseTypes).find(([, value]) => value === business?.enterpriseType)?.[0] ?? "TNHH_MTV",
    legalRepresentative: business?.representative?.fullName ?? "", representativePosition: business?.representative?.position ?? "",
    idNumber: identity?.identityNumber ?? "", fullName: identity?.fullName ?? "", birthDate: date(identity?.dateOfBirth),
    address: identity?.permanentAddress?.fullAddress ?? identity?.permanentAddress?.addressLine ?? "",
    useOtherContact: app?.contactInfo?.source === "OTHER", contactPhone: app?.contactInfo?.phone ?? "",
    alternateEmail: app?.contactInfo?.source === "OTHER" ? app.contactInfo.email ?? "" : "",
  };
}
export function toSellerLegal(values: Values): SaveSellerLegal {
  const identity = { fullName: values.fullName.trim(), identityNumber: values.idNumber,
    dateOfBirth: values.birthDate ? format(values.birthDate, "yyyy-MM-dd") : undefined,
    permanentAddress: addressBody(values.address) };
  if (values.business === "Cá nhân") return { legalType: "INDIVIDUAL", legalInfo: { identity } };
  const business = { legalName: values.legalName.trim(), registrationNumber: values.registrationNumber.trim(),
    registeredAddress: addressBody(values.registeredAddress), registeredAt: values.registrationDate ? format(values.registrationDate, "yyyy-MM-dd") : undefined,
    taxCode: values.taxCode.trim() || undefined, owner: identity };
  if (values.business === "Hộ kinh doanh") return { legalType: "HOUSEHOLD", legalInfo: business };
  const enterpriseType = enterpriseTypes[values.companyType as keyof typeof enterpriseTypes];
  if (!enterpriseType || enterpriseType === "OTHER") throw new Error("Loại hình doanh nghiệp này cần bổ sung thông tin trước khi lưu.");
  return { legalType: "BUSINESS", legalInfo: { ...business, enterpriseType,
    representative: { fullName: values.legalRepresentative.trim(), position: values.representativePosition.trim() } } };
}
