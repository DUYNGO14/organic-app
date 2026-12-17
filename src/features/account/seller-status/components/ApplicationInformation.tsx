import { Text, View } from "react-native";
import type { SellerApplication } from "../../seller-registration/schemas/seller-application.schema";
import { ApplicationInfoRow as Row } from "./ApplicationInfoRow";
import { sellerDate } from "../utils/seller-presentation";

export function ApplicationInformation({ app }: { app: SellerApplication }) {
  const legal = app.legalInfo;
  const identity = legal && ("identity" in legal ? legal.identity : legal.owner);
  const business = legal && !("identity" in legal) ? legal : undefined;
  const masked = identity?.identityNumber ? "•••••••••" + identity.identityNumber.slice(-3) : undefined;
  return <View className="gap-5">
    <View><Text className="font-vietnam text-label-lg text-muted">GIAN HÀNG</Text>
      <Row label="Tên gian hàng" value={app.shopInfo?.name} /></View>
    <View><Text className="font-vietnam text-label-lg text-muted">PHÁP LÝ</Text>
      <Row label="Loại hình" value={app.legalType ? { INDIVIDUAL: "Cá nhân", HOUSEHOLD: "Hộ kinh doanh", BUSINESS: "Doanh nghiệp" }[app.legalType] : undefined} />
      {business ? <>
        <Row label="Tên đăng ký" value={business.legalName} />
        <Row label="Mã đăng ký" value={business.registrationNumber} />
        <Row label="Mã số thuế" value={business.taxCode} />
        <Row label="Địa chỉ" value={business.registeredAddress?.fullAddress || business.registeredAddress?.addressLine} />
        <Row label="Ngày đăng ký" value={sellerDate(business.registeredAt)} />
        {business.representative ? <><Row label="Người đại diện" value={business.representative.fullName} />
          <Row label="Chức danh" value={business.representative.position} /></> : null}
      </> : null}</View>
    <View><Text className="font-vietnam text-label-lg text-muted">CĂN CƯỚC CÔNG DÂN</Text>
      <Text className="mt-1 font-vietnam text-body-sm text-muted">Đã ẩn số nhạy cảm</Text>
      <Row label="Họ và tên" value={identity?.fullName} />
      <Row label="Số CCCD" value={masked} />
      <Row label="Ngày sinh" value={sellerDate(identity?.dateOfBirth)} />
      <Row label="Thường trú" value={identity?.permanentAddress?.fullAddress || identity?.permanentAddress?.addressLine} /></View>
    <View><Text className="font-vietnam text-label-lg text-muted">LIÊN HỆ</Text>
      <Row label="Họ và tên" value={app.contactInfo?.contactName} />
      <Row label="Điện thoại" value={app.contactInfo?.phone} />
      <Row label="Email" value={app.contactInfo?.email} />
      <Row label="Điều khoản" value={app.termsAcceptance ? `Đã đồng ý (v${app.termsAcceptance.termsVersion})` : "Chưa đồng ý"} /></View>
  </View>;
}
