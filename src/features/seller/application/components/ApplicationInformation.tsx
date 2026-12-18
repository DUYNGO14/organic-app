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
    <View><Text className="font-vietnam text-label-lg text-muted">{localizeContent("GIAN HÀNG")}</Text>
      <Row label={localizeContent("Tên gian hàng")} value={app.shopInfo?.name} /></View>
    <View><Text className="font-vietnam text-label-lg text-muted">{localizeContent("PHÁP LÝ")}</Text>
      <Row label={localizeContent("Loại hình")} value={app.legalType ? { INDIVIDUAL: localizeContent("Cá nhân"), HOUSEHOLD: localizeContent("Hộ kinh doanh"), BUSINESS: localizeContent("Doanh nghiệp") }[app.legalType] : undefined} />
      {business ? <>
        <Row label={localizeContent("Tên đăng ký")} value={business.legalName} />
        <Row label={localizeContent("Mã đăng ký")} value={business.registrationNumber} />
        <Row label={localizeContent("Mã số thuế")} value={business.taxCode} />
        <Row label={localizeContent("Địa chỉ")} value={business.registeredAddress?.fullAddress || business.registeredAddress?.addressLine} />
        <Row label={localizeContent("Ngày đăng ký")} value={sellerDate(business.registeredAt)} />
        {business.representative ? <><Row label={localizeContent("Người đại diện")} value={business.representative.fullName} />
          <Row label={localizeContent("Chức danh")} value={business.representative.position} /></> : null}
      </> : null}</View>
    <View><Text className="font-vietnam text-label-lg text-muted">{localizeContent("CĂN CƯỚC CÔNG DÂN")}</Text>
      <Text className="mt-1 font-vietnam text-body-sm text-muted">{localizeContent("Đã ẩn số nhạy cảm")}</Text>
      <Row label={localizeContent("Họ và tên")} value={identity?.fullName} />
      <Row label={localizeContent("Số CCCD")} value={masked} />
      <Row label={localizeContent("Ngày sinh")} value={sellerDate(identity?.dateOfBirth)} />
      <Row label={localizeContent("Thường trú")} value={identity?.permanentAddress?.fullAddress || identity?.permanentAddress?.addressLine} /></View>
    <View><Text className="font-vietnam text-label-lg text-muted">{localizeContent("LIÊN HỆ")}</Text>
      <Row label={localizeContent("Họ và tên")} value={app.contactInfo?.contactName} />
      <Row label={localizeContent("Điện thoại")} value={app.contactInfo?.phone} />
      <Row label="Email" value={app.contactInfo?.email} />
      <Row label={localizeContent("Điều khoản")} value={app.termsAcceptance ? `${localizeContent("Đã đồng ý")} (v${app.termsAcceptance.termsVersion})` : localizeContent("Chưa đồng ý")} /></View>
  </View>;
}
