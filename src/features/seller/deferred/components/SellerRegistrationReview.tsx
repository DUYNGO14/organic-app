import { useTranslation } from "react-i18next";
import { localizeContent } from "@/localization/content";
import { format } from "date-fns";
import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { Checkbox } from "@/components/common";
import type { SellerRegistrationValues } from "@/features/seller/registration/schemas/seller-registration.schema";
import type { SellerIdentityPhoto } from "@/features/seller/registration/hooks/use-seller-identity-photos";

type Props = {
  form: SellerRegistrationValues;
  accountName: string;
  accountPhone: string;
  accountEmail: string;
  front: SellerIdentityPhoto | null;
  back: SellerIdentityPhoto | null;
  agreed: boolean;
  onAgreedChange: (value: boolean) => void;
  onEdit: (step: number) => void;
};

export function SellerRegistrationReview({ form, accountName, accountPhone, accountEmail, front, back, agreed, onAgreedChange, onEdit }: Props) {
  useTranslation();
  const businessDetails = form.business === "Cá nhân" ? "" : [
    `${localizeContent("uiText.registeredName2", "Tên đăng ký:")} ${form.legalName}`,
    `${localizeContent("uiText.registrationNumber2", "Mã đăng ký:")} ${form.registrationNumber}`,
    `${localizeContent("uiText.address2", "Địa chỉ:")} ${form.registeredAddress}`,
    `${localizeContent("uiText.registrationDate2", "Ngày đăng ký:")} ${form.registrationDate ? format(form.registrationDate, "dd/MM/yyyy") : localizeContent("uiText.notAvailable", "Chưa có")}`,
    `${localizeContent("uiText.taxCode", "Mã số thuế:")} ${form.taxCode || localizeContent("uiText.notAvailable", "Chưa có")}`,
    ...(form.business === "Doanh nghiệp" ? [
      `${localizeContent("uiText.legalRepresentative2", "Người đại diện:")} ${form.legalRepresentative || localizeContent("uiText.notAvailable", "Chưa có")}`,
      `${localizeContent("uiText.jobTitle2", "Chức danh:")} ${form.representativePosition || localizeContent("uiText.notAvailable", "Chưa có")}`,
      `${localizeContent("uiText.companyType2", "Loại hình doanh nghiệp:")} ${localizeContent(form.companyType)}`,
    ] : []),
    `${localizeContent("uiText.savedCertificates", "Giấy chứng nhận đã lưu:")} ${form.certificates.filter((file) => file.mediaId).length} ${localizeContent("uiText.files", "tệp")}`,
  ].join("\n");
  const sections = [
    {
      title: localizeContent("uiText.shopInformation", "Thông tin cửa hàng"),
      value: `${localizeContent("uiText.name", "Tên:")} ${form.name}\n${localizeContent("uiText.businessType2", "Loại hình:")} ${localizeContent(form.business)}${businessDetails ? `\n${businessDetails}` : ""}`,
      step: 1,
    },
    {
      title: localizeContent("uiText.identityDocuments", "Giấy tờ tùy thân (CCCD)"),
      value: `${localizeContent("uiText.idNumber", "Số CCCD:")} ${form.idNumber}\n${localizeContent("uiText.fullName2", "Họ tên:")} ${form.fullName}\n${localizeContent("uiText.dateOfBirth2", "Ngày sinh:")} ${form.birthDate ? format(form.birthDate, "dd/MM/yyyy") : localizeContent("uiText.notSelected", "Chưa chọn")}\n${localizeContent("uiText.address2", "Địa chỉ:")} ${form.address}\n${localizeContent("uiText.bothSidesOfTheId", "Ảnh hai mặt:")} ${front?.mediaId && back?.mediaId ? localizeContent("uiText.saved", "Đã lưu") : localizeContent("uiText.incomplete", "Chưa đủ")}`,
      step: 3,
    },
    {
      title: localizeContent("Thông tin liên hệ"),
      value: `${localizeContent("uiText.fullName2", "Họ tên:")} ${accountName}\n${localizeContent("uiText.phone2", "Điện thoại:")} ${form.useOtherContact ? form.contactPhone || localizeContent("uiText.notAvailable", "Chưa có") : accountPhone || form.contactPhone || localizeContent("uiText.notAvailable", "Chưa có")}\nEmail: ${form.useOtherContact ? form.alternateEmail : accountEmail}`,
      step: 4,
    },
  ];
  return <>
    <Text className="mb-2 font-vietnam text-headline-md text-ink">{localizeContent("uiText.reviewInformation", "Kiểm tra lại thông tin")}</Text>
    <Text className="mb-5 font-vietnam text-body-md text-muted">{localizeContent("uiText.reviewYourInformationBeforeSubmittingForApproval", "Rà soát thông tin trước khi gửi hồ sơ xét duyệt.")}</Text>
    {sections.map(({ title, value, step }) => <Pressable key={title} accessibilityRole="button" onPress={() => onEdit(step)} className="mb-3 rounded-lg border border-card-border bg-surface p-4">
      <View className="mb-3 flex-row items-center gap-3 border-b border-border pb-3">
        <Text className="flex-1 font-vietnam text-title-md text-ink">{title}</Text>
        <Text className="font-vietnam text-label-md text-primary">{localizeContent("uiText.edit", "Chỉnh sửa")}</Text>
      </View>
      <Text className="font-vietnam text-body-md text-muted">{value}</Text>
    </Pressable>)}
    <View className="mt-4 flex-row items-start gap-2">
      <Checkbox checked={agreed} onCheckedChange={onAgreedChange} accessibilityLabel={localizeContent("uiText.acceptTheSellerTermsAndPrivacyPolicy", "Đồng ý điều khoản nhà bán hàng và chính sách riêng tư")} />
      <Text className="min-h-12 flex-1 pt-3 font-vietnam text-body-sm text-ink">{localizeContent("\n        Tôi đồng ý với ")}<Text className="text-primary underline" onPress={() => router.push("/legal/terms")}>{localizeContent("uiText.sellerTerms", "Điều khoản Nhà bán hàng")}</Text>{localizeContent(" và ")}<Text className="text-primary underline" onPress={() => router.push("/legal/privacy")}>{localizeContent("uiText.privacyPolicy", "Chính sách riêng tư")}</Text>. <Text className="text-danger">*</Text>
      </Text>
    </View>
  </>;
}
