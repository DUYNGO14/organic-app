import { useAppColors } from "@/hooks/use-app-colors";
import { localizeContent } from "@/localization/content";
import { ContactRound, IdCard, Store } from "lucide-react-native";
import { Text, View } from "react-native";
import type { SellerApplication } from "@/features/seller/contracts/seller-application.schema";
import { ApplicationInfoRow as Row } from "@/features/seller/application/components/ApplicationInfoRow";
import { sellerDate } from "@/features/seller/shared/utils/seller-presentation";

function InformationCard({ title, icon: Icon, children }: {
  title: string; icon: typeof Store; children: React.ReactNode;
}) {
  const colors = useAppColors();
  return <View className="rounded-xl border border-card-border bg-surface px-3 py-2">
    <View className="mb-1 flex-row items-center gap-2">
      <Icon size={16} color={colors.primary} />
      <Text className="font-vietnam text-label-md text-primary">{title}</Text>
    </View>
    {children}
  </View>;
}

export function ApplicationInformation({ app, section }: {
  app: SellerApplication; section: "general" | "contact";
}) {
  const legal = app.legalInfo;
  const identity = legal && ("identity" in legal ? legal.identity : legal.owner);
  const business = legal && !("identity" in legal) ? legal : undefined;
  const masked = identity?.identityNumber ? "•••••••••" + identity.identityNumber.slice(-3) : undefined;
  const legalType = app.legalType
    ? { INDIVIDUAL: "Cá nhân", HOUSEHOLD: "Hộ kinh doanh", BUSINESS: "Doanh nghiệp" }[app.legalType]
    : undefined;

  if (section === "contact") return <InformationCard title={localizeContent("uiText.contact", "LIÊN HỆ")} icon={ContactRound}>
    <Row label={localizeContent("uiText.fullName", "Họ và tên")} value={app.contactInfo?.contactName} />
    <Row label={localizeContent("uiText.phone", "Điện thoại")} value={app.contactInfo?.phone} />
    <Row label="Email" value={app.contactInfo?.email} />
    <Row label={localizeContent("uiText.terms", "Điều khoản")}
      value={app.termsAcceptance ? `${localizeContent("uiText.accepted", "Đã đồng ý")} (v${app.termsAcceptance.termsVersion})` : undefined}
      missingLabel={localizeContent("uiText.notAccepted", "Chưa đồng ý")} />
  </InformationCard>;

  return <View className="gap-3">
    <InformationCard title={localizeContent("uiText.shopAndLegal", "GIAN HÀNG & PHÁP LÝ")} icon={Store}>
      <Row label={localizeContent("uiText.shopName2", "Tên gian hàng")} value={app.shopInfo?.name} />
      <Row label={localizeContent("uiText.businessType", "Loại hình")} value={legalType} />
      {business ? <>
        <Row label={localizeContent("uiText.registeredName", "Tên đăng ký")} value={business.legalName} />
        <Row label={localizeContent("uiText.registrationNumber", "Mã đăng ký")} value={business.registrationNumber} />
        <Row label={localizeContent("uiText.taxId", "Mã số thuế")} value={business.taxCode} />
        <Row label={localizeContent("uiText.address", "Địa chỉ")} value={business.registeredAddress?.fullAddress || business.registeredAddress?.addressLine} />
        <Row label={localizeContent("uiText.registrationDate", "Ngày đăng ký")} value={sellerDate(business.registeredAt)} />
        {business.representative ? <>
          <Row label={localizeContent("uiText.representative", "Người đại diện")} value={business.representative.fullName} />
          <Row label={localizeContent("uiText.jobTitle", "Chức danh")} value={business.representative.position} />
        </> : null}
      </> : null}
    </InformationCard>
    <InformationCard title={localizeContent("uiText.identityCard", "CĂN CƯỚC CÔNG DÂN")} icon={IdCard}>
      <Text className="mb-1 self-start rounded-full bg-primary-container px-2 py-1 font-vietnam text-label-sm text-primary">
        {localizeContent("uiText.sensitiveNumbersHidden", "Đã ẩn số nhạy cảm")}
      </Text>
      <Row label={localizeContent("uiText.fullName", "Họ và tên")} value={identity?.fullName} />
      <Row label={localizeContent("uiText.identityCardNumber", "Số CCCD")} value={masked} />
      <Row label={localizeContent("uiText.dateOfBirth", "Ngày sinh")} value={sellerDate(identity?.dateOfBirth)} />
      <Row label={localizeContent("uiText.permanentResidence", "Thường trú")} value={identity?.permanentAddress?.fullAddress || identity?.permanentAddress?.addressLine} />
    </InformationCard>
  </View>;
}
