import { useTranslation } from "react-i18next";
import { localizeContent } from "@/localization/content";
import { Text, View } from "react-native";
import type { SellerApplication } from "../schemas/seller-application.schema";
import { ApplicationInfoRow as Row } from "./ApplicationInfoRow";
import { sellerDate } from "../utils/seller-presentation";

export function ApplicationInformation({ app }: { app: SellerApplication }) {
  useTranslation();
  const legal = app.legalInfo;
  const identity = legal && ("identity" in legal ? legal.identity : legal.owner);
  const business = legal && !("identity" in legal) ? legal : undefined;
  const masked = identity?.identityNumber ? "•••••••••" + identity.identityNumber.slice(-3) : undefined;
  return <View className="gap-5">
    <View><Text className="font-vietnam text-label-lg text-muted">{localizeContent("uiText.shop", "GIAN HÀNG")}</Text>
      <Row label={localizeContent("uiText.shopName2", "Tên gian hàng")} value={app.shopInfo?.name} /></View>
    <View><Text className="font-vietnam text-label-lg text-muted">{localizeContent("uiText.legal", "PHÁP LÝ")}</Text>
      <Row label={localizeContent("uiText.businessType", "Loại hình")} value={app.legalType ? { INDIVIDUAL: localizeContent("uiText.individual", "Cá nhân"), HOUSEHOLD: localizeContent("uiText.householdBusiness", "Hộ kinh doanh"), BUSINESS: localizeContent("uiText.company", "Doanh nghiệp") }[app.legalType] : undefined} />
      {business ? <>
        <Row label={localizeContent("uiText.registeredName", "Tên đăng ký")} value={business.legalName} />
        <Row label={localizeContent("uiText.registrationNumber", "Mã đăng ký")} value={business.registrationNumber} />
        <Row label={localizeContent("uiText.taxId", "Mã số thuế")} value={business.taxCode} />
        <Row label={localizeContent("uiText.address", "Địa chỉ")} value={business.registeredAddress?.fullAddress || business.registeredAddress?.addressLine} />
        <Row label={localizeContent("uiText.registrationDate", "Ngày đăng ký")} value={sellerDate(business.registeredAt)} />
        {business.representative ? <><Row label={localizeContent("uiText.representative", "Người đại diện")} value={business.representative.fullName} />
          <Row label={localizeContent("uiText.jobTitle", "Chức danh")} value={business.representative.position} /></> : null}
      </> : null}</View>
    <View><Text className="font-vietnam text-label-lg text-muted">{localizeContent("uiText.identityCard", "CĂN CƯỚC CÔNG DÂN")}</Text>
      <Text className="mt-1 font-vietnam text-body-sm text-muted">{localizeContent("uiText.sensitiveNumbersHidden", "Đã ẩn số nhạy cảm")}</Text>
      <Row label={localizeContent("uiText.fullName", "Họ và tên")} value={identity?.fullName} />
      <Row label={localizeContent("uiText.identityCardNumber", "Số CCCD")} value={masked} />
      <Row label={localizeContent("uiText.dateOfBirth", "Ngày sinh")} value={sellerDate(identity?.dateOfBirth)} />
      <Row label={localizeContent("uiText.permanentResidence", "Thường trú")} value={identity?.permanentAddress?.fullAddress || identity?.permanentAddress?.addressLine} /></View>
    <View><Text className="font-vietnam text-label-lg text-muted">{localizeContent("uiText.contact", "LIÊN HỆ")}</Text>
      <Row label={localizeContent("uiText.fullName", "Họ và tên")} value={app.contactInfo?.contactName} />
      <Row label={localizeContent("uiText.phone", "Điện thoại")} value={app.contactInfo?.phone} />
      <Row label="Email" value={app.contactInfo?.email} />
      <Row label={localizeContent("uiText.terms", "Điều khoản")} value={app.termsAcceptance ? `${localizeContent("uiText.accepted", "Đã đồng ý")} (v${app.termsAcceptance.termsVersion})` : localizeContent("uiText.notAccepted", "Chưa đồng ý")} /></View>
  </View>;
}
