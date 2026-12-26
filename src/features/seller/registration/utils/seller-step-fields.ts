import type { SellerRegistrationValues } from "@/features/seller/registration/schemas/seller-registration.schema";

export function sellerStepFields(step: number, business: string): (keyof SellerRegistrationValues)[] {
  if (step === 1) return ["name"];
  if (step === 2) {
    if (business === "Cá nhân") return ["business"];
    const fields: (keyof SellerRegistrationValues)[] = ["business", "certificates", "legalName", "registrationNumber", "registeredAddress", "registrationDate", "taxCode"];
    if (business === "Doanh nghiệp") fields.push("companyType", "legalRepresentative", "representativePosition");
    return fields;
  }
  if (step === 3) return ["idNumber", "birthDate", "fullName", "address"];
  return ["contactPhone", "alternateEmail"];
}
