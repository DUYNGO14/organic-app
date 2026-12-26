import { isPersonName, isStoreName } from "@/utils/text-validation";
import { isValidPhoneNumber } from "libphonenumber-js";
import { z } from "zod";
import { isAdultBirthDate } from "@/utils/age-validation";
import {
  isRegistrationCode,
  isVietnameseAddress,
  isVietnamTaxCode,
} from "@/features/seller/registration/utils/seller-field-validation";
import {
  CERTIFICATE_MIME_TYPES,
  MAX_CERTIFICATE_BYTES,
  MAX_CERTIFICATE_FILES,
} from "@/features/seller/registration/utils/validate-business-certificate";

const certificateSchema = z.object({
  uri: z.string().min(1).optional(),
  name: z.string().min(1),
  size: z.number().positive().max(MAX_CERTIFICATE_BYTES).optional(),
  mimeType: z.enum(CERTIFICATE_MIME_TYPES).optional(),
  mediaId: z.string().optional(),
}).refine((file) => Boolean(file.uri || file.mediaId), "Thiếu tệp giấy chứng nhận");

export const sellerRegistrationSchema = z.object({
  name: z.string().trim()
    .min(3, "Tên cửa hàng phải có ít nhất 3 ký tự")
    .max(120, "Tên cửa hàng tối đa 120 ký tự")
    .refine((value) => !value || isStoreName(value), "Tên cửa hàng chỉ được chứa chữ, số và khoảng trắng"),
  business: z.string().min(1, "Vui lòng chọn loại hình kinh doanh"),
  certificates: z.array(certificateSchema).max(MAX_CERTIFICATE_FILES, "Tối đa 3 giấy chứng nhận"),
  legalName: z.string().trim()
    .max(300, "Tên đăng ký tối đa 300 ký tự")
    .refine((value) => !value || isStoreName(value), "Tên hộ kinh doanh hoặc công ty chỉ được chứa chữ, số và khoảng trắng"),
  registrationNumber: z.string().trim()
    .max(100, "Mã đăng ký tối đa 100 ký tự")
    .refine((value) => !value || isRegistrationCode(value), "Mã đăng ký chỉ được chứa chữ và số, không có khoảng trắng"),
  registeredAddress: z.string().trim()
    .max(200, "Địa chỉ đăng ký tối đa 200 ký tự")
    .refine((value) => !value || isVietnameseAddress(value), "Địa chỉ chỉ được chứa chữ, số và các dấu / - , . thông dụng"),
  registrationDate: z.date().nullable(),
  taxCode: z.string().trim()
    .max(14, "Mã số thuế tối đa 14 ký tự")
    .refine((value) => !value || isVietnamTaxCode(value), "Mã số thuế phải gồm 10 hoặc 12 chữ số; đơn vị phụ thuộc có thể dùng 13 số hoặc dạng 10-3"),
  companyType: z.string(),
  legalRepresentative: z.string().trim()
    .max(150, "Tên người đại diện tối đa 150 ký tự")
    .refine((value) => !value || isPersonName(value), "Tên người đại diện chỉ được chứa chữ và khoảng trắng"),
  representativePosition: z.string().trim()
    .max(150, "Chức danh tối đa 150 ký tự")
    .refine((value) => !value || isPersonName(value), "Chức danh chỉ được chứa chữ và khoảng trắng"),
  idNumber: z.string().regex(/^\d{12}$/, "Số CCCD phải gồm đúng 12 chữ số"),
  birthDate: z.date().nullable()
    .refine((value) => value !== null, "Vui lòng chọn ngày sinh")
    .refine((value) => value === null || isAdultBirthDate(value), "Năm sinh phải cách năm hiện tại ít nhất 18 năm"),
  fullName: z.string().trim()
    .min(1, "Vui lòng nhập họ và tên")
    .max(150, "Họ và tên tối đa 150 ký tự")
    .refine((value) => !value || isPersonName(value), "Họ và tên chỉ được chứa chữ và khoảng trắng"),
  address: z.string().trim()
    .min(1, "Vui lòng nhập địa chỉ thường trú")
    .max(200, "Địa chỉ thường trú tối đa 200 ký tự")
    .refine((value) => !value || isVietnameseAddress(value), "Địa chỉ thường trú chỉ được chứa chữ, số và các dấu / - , . thông dụng"),
  useOtherContact: z.boolean(),
  contactPhone: z.string().trim()
    .refine((value) => !value || isValidPhoneNumber(value, "VN"), "Số điện thoại không hợp lệ"),
  alternateEmail: z.string(),
  otpCode: z.string(),
}).superRefine((values, context) => {
  const {
    business, certificates, legalName, registrationNumber, registeredAddress,
    registrationDate, companyType, useOtherContact, alternateEmail, otpCode,
  } = values;

  if (business === "Hộ kinh doanh" || business === "Doanh nghiệp") {
    if (certificates.length === 0) context.addIssue({ code: "custom", path: ["certificates"], message: "Vui lòng tải lên giấy chứng nhận đăng ký kinh doanh" });
    if (!legalName) context.addIssue({ code: "custom", path: ["legalName"], message: business === "Hộ kinh doanh" ? "Vui lòng nhập tên hộ kinh doanh" : "Vui lòng nhập tên công ty" });
    if (!registrationNumber) context.addIssue({ code: "custom", path: ["registrationNumber"], message: business === "Hộ kinh doanh" ? "Vui lòng nhập mã số đăng ký hộ kinh doanh" : "Vui lòng nhập mã doanh nghiệp" });
    if (business === "Hộ kinh doanh" && registrationNumber.length > 30) context.addIssue({ code: "custom", path: ["registrationNumber"], message: "Mã đăng ký hộ kinh doanh tối đa 30 ký tự" });
    if (!registeredAddress) context.addIssue({ code: "custom", path: ["registeredAddress"], message: "Vui lòng nhập địa chỉ đăng ký đầy đủ" });
    if (registrationDate && registrationDate > new Date()) context.addIssue({ code: "custom", path: ["registrationDate"], message: "Ngày đăng ký không được ở tương lai" });
    if (business === "Doanh nghiệp" && !companyType) context.addIssue({ code: "custom", path: ["companyType"], message: "Vui lòng chọn loại hình doanh nghiệp" });
  }
  if (!useOtherContact) return;
  if (!z.email().safeParse(alternateEmail.trim()).success) {
    context.addIssue({ code: "custom", path: ["alternateEmail"], message: "Vui lòng nhập email liên hệ hợp lệ" });
  }
  if (!/^\d{6}$/.test(otpCode)) {
    context.addIssue({ code: "custom", path: ["otpCode"], message: "Mã OTP phải gồm đúng 6 chữ số" });
  }
});

export type SellerRegistrationValues = z.input<typeof sellerRegistrationSchema>;
