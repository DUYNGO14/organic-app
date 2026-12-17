import { format } from "date-fns";
import { Pressable, Text, View } from "react-native";
import type { SellerRegistrationValues } from "../schemas/seller-registration.schema";

type Props = {
  form: SellerRegistrationValues;
  accountName: string;
  accountPhone: string;
  accountEmail: string;
  front: string | null;
  back: string | null;
  onEdit: (step: number) => void;
};

export function SellerRegistrationReview({ form, accountName, accountPhone, accountEmail, front, back, onEdit }: Props) {
  const businessDetails = form.business === "Cá nhân" ? "" : [
    `Tên đăng ký: ${form.legalName}`,
    `Mã đăng ký: ${form.registrationNumber}`,
    `Địa chỉ: ${form.registeredAddress}`,
    `Ngày đăng ký: ${form.registrationDate ? format(form.registrationDate, "dd/MM/yyyy") : "Chưa có"}`,
    `Mã số thuế: ${form.taxCode || "Chưa có"}`,
    ...(form.business === "Doanh nghiệp" ? [
      `Người đại diện: ${form.legalRepresentative || "Chưa có"}`,
      `Chức danh: ${form.representativePosition || "Chưa có"}`,
      `Loại hình doanh nghiệp: ${form.companyType}`,
    ] : []),
    `Giấy chứng nhận: ${form.certificates.length} tệp`,
  ].join("\n");
  const sections = [
    {
      title: "Thông tin cửa hàng",
      value: `Tên: ${form.name}\nLoại hình: ${form.business}${businessDetails ? `\n${businessDetails}` : ""}`,
      step: 1,
    },
    {
      title: "Giấy tờ tùy thân (CCCD)",
      value: `Số CCCD: ${form.idNumber}\nHọ tên: ${form.fullName}\nNgày sinh: ${form.birthDate ? format(form.birthDate, "dd/MM/yyyy") : "Chưa chọn"}\nĐịa chỉ: ${form.address}\nẢnh hai mặt: ${front && back ? "Đã thêm" : "Chưa có"}`,
      step: 3,
    },
    {
      title: "Thông tin liên hệ",
      value: `Họ tên: ${accountName}\nĐiện thoại: ${form.useOtherContact ? form.contactPhone || "Chưa có" : accountPhone || form.contactPhone || "Chưa có"}\nEmail: ${form.useOtherContact ? form.alternateEmail : accountEmail}`,
      step: 4,
    },
  ];
  return <>
    <Text className="mb-2 font-vietnam text-headline-md text-ink">Kiểm tra lại thông tin</Text>
    <Text className="mb-5 font-vietnam text-body-md text-muted">Rà soát thông tin trước khi gửi hồ sơ xét duyệt.</Text>
    {sections.map(({ title, value, step }) => <Pressable key={title} accessibilityRole="button" onPress={() => onEdit(step)} className="mb-3 rounded-lg border border-card-border bg-surface p-4">
      <View className="mb-3 flex-row items-center gap-3 border-b border-border pb-3">
        <Text className="flex-1 font-vietnam text-title-md text-ink">{title}</Text>
        <Text className="font-vietnam text-label-md text-primary">Chỉnh sửa</Text>
      </View>
      <Text className="font-vietnam text-body-md text-muted">{value}</Text>
    </Pressable>)}
  </>;
}
