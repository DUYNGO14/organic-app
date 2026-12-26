import { useTranslation } from "react-i18next";
import { localizeContent } from "@/localization/content";
import { ControlledDateTimeInput, ControlledSelectInput, ControlledTextInput, FormField } from "@/components/forms";
import { useAppColors } from "@/hooks/use-app-colors";
import * as DocumentPicker from "expo-document-picker";
import { Image } from "expo-image";
import { FileText, Plus, X } from "lucide-react-native";
import { useRef, useState } from "react";
import { useController, useWatch, type Control } from "react-hook-form";
import { Pressable, StyleSheet, Text, View, type LayoutChangeEvent } from "react-native";
import type { SellerRegistrationValues } from "@/features/seller/registration/schemas/seller-registration.schema";
import type { SellerOnboardingConfig } from "@/features/seller/contracts/seller-onboarding.schema";
import { CERTIFICATE_MIME_TYPES, MAX_CERTIFICATE_BYTES, MAX_CERTIFICATE_FILES, validateBusinessCertificate } from "@/features/seller/registration/utils/validate-business-certificate";
import { DocumentGuide } from "@/features/seller/registration/components/SellerRegistrationDetails";

const companyTypes = [
  { value: "TNHH_MTV", label: "Công ty TNHH một thành viên" },
  { value: "TNHH_2TV", label: "Công ty TNHH hai thành viên trở lên" },
  { value: "CO_PHAN", label: "Công ty cổ phần" },
  { value: "HOP_DANH", label: "Công ty hợp danh" },
  { value: "TU_NHAN", label: "Doanh nghiệp tư nhân" },
];

const certificateTileStyle = StyleSheet.create({ tile: { width: "48%", aspectRatio: 1.2, minHeight: 112 } }).tile;

type FieldName = keyof SellerRegistrationValues;
type Props = {
  control: Control<SellerRegistrationValues>;
  business: string;
  config: SellerOnboardingConfig;
  onFieldPosition: (key: FieldName, offset: number) => void;
};

export function SellerBusinessDetails({ control, business, config, onFieldPosition }: Props) {
  useTranslation();
  const colors = useAppColors();
  const { field: certificateField, fieldState: certificateState } = useController({ control, name: "certificates" });
  const values = useWatch({ control });
  const [pickError, setPickError] = useState<string | null>(null);
  const [guideVisible, setGuideVisible] = useState(false);
  const isCompany = business === "Doanh nghiệp";
  const certificates = certificateField.value;
  const detailsOffset = useRef(0);
  const cardOffset = useRef(0);
  const locate = (key: FieldName, inCard = true) => (event: LayoutChangeEvent) => {
    onFieldPosition(key, detailsOffset.current + (inCard ? cardOffset.current : 0) + event.nativeEvent.layout.y);
  };

  async function chooseCertificates() {
    if (certificates.length >= MAX_CERTIFICATE_FILES) return;
    setPickError(null);
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: [...CERTIFICATE_MIME_TYPES],
        multiple: true,
        copyToCacheDirectory: true,
      });
      certificateField.onBlur();
      if (result.canceled) return;
      const selected = [] as typeof certificates;
      for (const asset of result.assets) {
        const checked = validateBusinessCertificate(asset);
        if (!checked.valid) {
          setPickError(checked.reason === "too-large"
            ? "Mỗi tệp không được vượt quá 10 MB (10.485.760 byte)."
            : checked.reason === "unknown-size"
              ? "Không xác định được dung lượng tệp. Vui lòng chọn tệp khác."
              : "Chỉ hỗ trợ JPEG, PNG, WebP hoặc PDF.");
          continue;
        }
        if (checked.file.size! > config.maxFileBytes || !config.mimeTypes.includes(checked.file.mimeType!)) {
          setPickError("Tệp không đúng định dạng hoặc vượt dung lượng giấy tờ cho phép.");
          continue;
        }
        if (certificates.some((file) => file.uri === checked.file.uri) || selected.some((file) => file.uri === checked.file.uri)) continue;
        selected.push(checked.file);
      }
      if (certificates.length + selected.length > MAX_CERTIFICATE_FILES) {
        setPickError("Chỉ được tải lên tối đa 3 tệp.");
      }
      certificateField.onChange([...certificates, ...selected].slice(0, MAX_CERTIFICATE_FILES));
    } catch {
      setPickError("Không thể mở tệp. Vui lòng thử lại.");
    }
  }

  function input(key: "legalName" | "registrationNumber" | "registeredAddress" | "taxCode" | "legalRepresentative" | "representativePosition", label: string, maxLength: number, required = false) {
    const value = values[key] ?? "";
    return <View onLayout={locate(key)}>
      <ControlledTextInput
        control={control}
        name={key}
        label={label}
        required={required}
        maxLength={maxLength}
        autoCapitalize={key === "registrationNumber" ? "characters" : key === "legalRepresentative" ? "words" : "sentences"}
        autoCorrect={key !== "registrationNumber" && key !== "taxCode"}
        keyboardType={key === "taxCode" ? "numbers-and-punctuation" : undefined}
        helperText={key === "registrationNumber" ? localizeContent("uiText.useLettersAndNumbersOnlyWithoutSpaces", "Chỉ nhập chữ và số, không có khoảng trắng") : key === "taxCode" ? localizeContent("uiText.enter10Or12DigitsADependentUnitMayUseThe103Format", "Nhập 10 hoặc 12 số; đơn vị phụ thuộc có thể dùng dạng 10-3") : undefined}
      />
      <Text className="mt-1 text-right font-vietnam text-label-sm text-muted">{value.length}/{maxLength}</Text>
    </View>;
  }

  return <View onLayout={(event) => { detailsOffset.current = event.nativeEvent.layout.y; }} className="mt-5 gap-5">
    <View onLayout={locate("certificates", false)}>
      <View className="mb-3 flex-row items-start justify-between gap-3">
        <Text className="min-w-0 flex-1 font-vietnam text-label-lg text-ink">
          {isCompany
            ? localizeContent("uiText.uploadTheCompanySRegistrationCertificate", "Tải lên Giấy chứng nhận đăng ký doanh nghiệp của công ty")
            : localizeContent("uiText.uploadTheHouseholdBusinessRegistrationCertificate", "Tải lên Giấy chứng nhận đăng ký hộ kinh doanh")}
          <Text className="text-danger"> *</Text>
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={localizeContent("uiText.viewCertificateGuide", "Xem hướng dẫn giấy chứng nhận")}
          onPress={() => setGuideVisible(true)}
          className="min-h-10 justify-center"
        >
          <Text className="font-vietnam text-label-md text-primary">{localizeContent("uiText.viewExample", "Xem mẫu")}</Text>
        </Pressable>
      </View>
      <FormField
        error={certificateState.error?.message ?? pickError ?? undefined}
        helperText={`JPEG, PNG, WebP ${localizeContent("uiText.orPdfUpTo", "hoặc PDF · tối đa")} ${Math.floor(Math.min(config.maxFileBytes, MAX_CERTIFICATE_BYTES) / 1_048_576)} ${localizeContent("uiText.mbPerFileUpTo3Files", "MB/tệp · tối đa 3 tệp")}`}
      >
        <View className="flex-row flex-wrap gap-2">
          {certificates.map((file, index) => (
            <View
              key={`${file.mediaId ?? file.uri}-${index}`}
              style={certificateTileStyle}
              className="relative overflow-hidden rounded-lg border border-border bg-surface"
              accessibilityLabel={!file.uri ? `${localizeContent("uiText.savedFile", "Tệp đã lưu:")} ${file.name}` : file.mimeType === "application/pdf" ? `${localizeContent("uiText.pdfFile", "Tệp PDF:")} ${file.name}` : `${localizeContent("uiText.image", "Ảnh:")} ${file.name}`}
            >
              {!file.uri || file.mimeType === "application/pdf" ? (
                <View className="flex-1 items-center justify-center gap-1 bg-surface-container-low">
                  <FileText color={colors.primary} size={42} />
                  <Text className="text-center font-vietnam text-label-sm text-primary">{file.uri ? "PDF" : localizeContent("uiText.saved", "Đã lưu")}</Text>
                </View>
              ) : (
                <Image source={{ uri: file.uri }} contentFit="cover" style={StyleSheet.absoluteFill} />
              )}
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${localizeContent("uiText.delete", "Xóa")} ${file.name}`}
                onPress={() => {
                  certificateField.onChange(certificates.filter((_, itemIndex) => itemIndex !== index));
                  certificateField.onBlur();
                  setPickError(null);
                }}
                className="absolute right-1 top-1 h-8 w-8 items-center justify-center rounded-full bg-photo-scrim/70"
              >
                <X color={colors.onPhoto} size={18} />
              </Pressable>
            </View>
          ))}
          {certificates.length < MAX_CERTIFICATE_FILES ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={localizeContent("uiText.uploadAnotherBusinessRegistrationCertificate", "Tải thêm giấy chứng nhận đăng ký kinh doanh")}
              accessibilityHint={certificateState.error?.message ?? pickError ?? undefined}
              onPress={() => void chooseCertificates()}
              style={certificateTileStyle}
              className="items-center justify-center gap-1 rounded-lg border border-dashed border-primary bg-surface px-2 active:bg-surface-soft"
            >
              <Plus color={colors.primary} size={24} />
              <Text numberOfLines={1} className="text-center font-vietnam text-label-md text-primary">
                {localizeContent("uiText.chooseFiles", "Chọn tệp")}
              </Text>
              <Text className="text-center font-vietnam text-label-sm text-muted">
                {certificates.length}/{MAX_CERTIFICATE_FILES}
              </Text>
            </Pressable>
          ) : null}
        </View>
      </FormField>
      {guideVisible ? <DocumentGuide kind={isCompany ? "certificate-company" : "certificate-household"} onClose={() => setGuideVisible(false)} /> : null}
    </View>
    <View onLayout={(event) => { cardOffset.current = event.nativeEvent.layout.y; }} className="gap-4 rounded-lg bg-surface-soft p-4">
      <Text className="font-vietnam text-title-md text-ink">{isCompany ? localizeContent("uiText.companyInformation", "Thông tin công ty") : localizeContent("uiText.householdBusinessInformation", "Thông tin hộ kinh doanh")}</Text>
      {input("legalName", isCompany ? localizeContent("uiText.companyName", "Tên công ty") : localizeContent("uiText.householdBusinessName", "Tên hộ kinh doanh"), 300, true)}
      {input("registrationNumber", isCompany ? localizeContent("uiText.companyRegistrationNumber", "Mã doanh nghiệp") : localizeContent("uiText.householdBusinessRegistrationNumber", "Mã số đăng ký hộ kinh doanh"), isCompany ? 100 : 30, true)}
      {input("registeredAddress", "Địa chỉ đăng ký đầy đủ", 200, true)}
      <View onLayout={locate("registrationDate")}><ControlledDateTimeInput control={control} name="registrationDate" label={localizeContent("uiText.registrationDateIfAvailable", "Ngày đăng ký (nếu có)")} mode="date" maximumDate={new Date()} /></View>
      {input("taxCode", "Mã số thuế (nếu có)", 14)}
      {isCompany ? <>
        <View onLayout={locate("companyType")}><ControlledSelectInput control={control} name="companyType" label={localizeContent("uiText.companyType", "Loại hình doanh nghiệp")} options={companyTypes} /></View>
        {input("legalRepresentative", "Người đại diện pháp luật", 150)}
        {input("representativePosition", "Chức danh", 150)}
      </> : null}
    </View>
  </View>;
}
