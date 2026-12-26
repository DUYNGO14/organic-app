import { isAxiosError } from "axios";
import type { SellerRegistrationValues } from "@/features/seller/registration/schemas/seller-registration.schema";
import type { SellerApplication } from "@/features/seller/contracts/seller-application.schema";

export class SellerValidationFailure extends Error {
  constructor(public issues: NonNullable<SellerApplication["review"]>["issues"]) {
    super(issues?.map(issue => issue.message).join("\n") || "Hồ sơ chưa đầy đủ.");
  }
}
const fields: Record<string, keyof SellerRegistrationValues> = {
  "shopInfo.name": "name", name: "name", legalName: "legalName",
  registrationNumber: "registrationNumber", taxCode: "taxCode", enterpriseType: "companyType",
  registeredAt: "registrationDate", registeredAddress: "registeredAddress",
  identityNumber: "idNumber", dateOfBirth: "birthDate", fullName: "fullName",
  permanentAddress: "address", phone: "contactPhone", email: "alternateEmail",
};
export function sellerFieldErrors(error: unknown) {
  let issues: unknown = error instanceof SellerValidationFailure ? error.issues : undefined;
  if (isAxiosError(error)) {
    const body = error.response?.data;
    issues = body?.error?.details?.errors ?? body?.details?.errors;
  }
  if (!Array.isArray(issues)) return [];
  return issues.flatMap((issue: unknown) => {
    if (!issue || typeof issue !== "object" || !("fieldPath" in issue) || !("message" in issue)) return [];
    if (typeof issue.fieldPath !== "string" || typeof issue.message !== "string") return [];
    const path = issue.fieldPath;
    const field = path.includes("representative.fullName") ? "legalRepresentative"
      : path.includes("representative.position") ? "representativePosition"
      : fields[path] ?? Object.entries(fields).find(([key]) => path.split(".").includes(key))?.[1];
    if (!field) return [];
    const step = field === "name" ? 1 : ["idNumber", "birthDate", "fullName", "address"].includes(field) ? 3
      : ["contactPhone", "alternateEmail"].includes(field) ? 4 : 2;
    return [{ field, message: issue.message, step }];
  });
}
