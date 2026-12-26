import type { SellerRegistrationValues } from "@/features/seller/registration/schemas/seller-registration.schema";

export const emptySellerRegistrationForm: SellerRegistrationValues = {
  name: "",
  business: "Cá nhân",
  certificates: [],
  legalName: "",
  registrationNumber: "",
  registeredAddress: "",
  registrationDate: null,
  taxCode: "",
  companyType: "TNHH_MTV",
  legalRepresentative: "",
  representativePosition: "",
  idNumber: "",
  birthDate: null,
  fullName: "",
  address: "",
  useOtherContact: false,
  contactPhone: "",
  alternateEmail: "",
  otpCode: "",
};
