import { useTranslation } from "react-i18next";
import { localizeContent } from "@/localization/content";
import { format } from "date-fns";
import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { Checkbox } from "@/components/common/index";
import type { SellerRegistrationValues } from "../../registration/schemas/seller-registration.schema";
import type { SellerIdentityPhoto } from "../../registration/hooks/use-seller-identity-photos";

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
    `${localizeContent("Tên đăng ký:")} ${form.legalName}`,
    `${localizeContent("Mã đăng ký:")} ${form.registrationNumber}`,
    `${localizeContent("Địa chỉ:")} ${form.registeredAddress}`,
    `${localizeContent("Ngày đăng ký:")} ${form.registrationDate ? format(form.registrationDate, "dd/MM/yyyy") : localizeContent("Chưa có")}`,
    `${localizeContent("Mã số thuế:")} ${form.taxCode || localizeContent("Chưa có")}`,
    ...(form.business === "Doanh nghiệp" ? [
      `${localizeContent("Người đại diện:")} ${form.legalRepresentative || localizeContent("Chưa có")}`,
      `${localizeContent("Chức danh:")} ${form.representativePosition || localizeContent("Chưa có")}`,
      `${localizeContent("Loại hình doanh nghiệp:")} ${localizeContent(form.companyType)}`,
    ] : []),
    `${localizeContent("Giấy chứng nhận đã lưu:")} ${form.certificates.filter((file) => file.mediaId).length} ${localizeContent("tệp")}`,
  ].join("\n");
  const sections = [
    {
      title: localizeContent("Thông tin cửa hàng"),
      value: `${localizeContent("Tên:")} ${form.name}\n${localizeContent("Loại hình:")} ${localizeContent(form.business)}${businessDetails ? `\n${businessDetails}` : ""}`,
      step: 1,
    },
    {
      title: localizeContent("Giấy tờ tùy thân (CCCD)"),
      value: `${localizeContent("Số CCCD:")} ${form.idNumber}\n${localizeContent("Họ tên:")} ${form.fullName}\n${localizeContent("Ngày sinh:")} ${form.birthDate ? format(form.birthDate, "dd/MM/yyyy") : localizeContent("Chưa chọn")}\n${localizeContent("Địa chỉ:")} ${form.address}\n${localizeContent("Ảnh hai mặt:")} ${front?.mediaId && back?.mediaId ? localizeContent("Đã lưu") : localizeContent("Chưa đủ")}`,
      step: 3,
    },
    {
      title: localizeContent("Thông tin liên hệ"),
      value: `${localizeContent("Họ tên:")} ${accountName}\n${localizeContent("Điện thoại:")} ${form.useOtherContact ? form.contactPhone || localizeContent("Chưa có") : accountPhone || form.contactPhone || localizeContent("Chưa có")}\nEmail: ${form.useOtherContact ? form.alternateEmail : accountEmail}`,
      step: 4,
    },
  ];
  return <>
    <Text className="mb-2 font-vietnam text-headline-md text-ink">{localizeContent("Kiểm tra lại thông tin")}</Text>
    <Text className="mb-5 font-vietnam text-body-md text-muted">{localizeContent("Rà soát thông tin trước khi gửi hồ sơ xét duyệt.")}</Text>
    {sections.map(({ title, value, step }) => <Pressable key={title} accessibilityRole="button" onPress={() => onEdit(step)} className="mb-3 rounded-lg border border-card-border bg-surface p-4">
      <View className="mb-3 flex-row items-center gap-3 border-b border-border pb-3">
        <Text className="flex-1 font-vietnam text-title-md text-ink">{title}</Text>
        <Text className="font-vietnam text-label-md text-primary">{localizeContent("Chỉnh sửa")}</Text>
      </View>
      <Text className="font-vietnam text-body-md text-muted">{value}</Text>
    </Pressable>)}
    <View className="mt-4 flex-row items-start gap-2">
      <Checkbox checked={agreed} onCheckedChange={onAgreedChange} accessibilityLabel={localizeContent("Đồng ý điều khoản nhà bán hàng và chính sách riêng tư")} />
      <Text className="min-h-12 flex-1 pt-3 font-vietnam text-body-sm text-ink">{localizeContent("\n        Tôi đồng ý với ")}<Text className="text-primary underline" onPress={() => router.push("/legal/terms")}>{localizeContent("Điều khoản Nhà bán hàng")}</Text>{localizeContent(" và ")}<Text className="text-primary underline" onPress={() => router.push("/legal/privacy")}>{localizeContent("Chính sách riêng tư")}</Text>. <Text className="text-danger">*</Text>
      </Text>
    </View>
  </>;
}
