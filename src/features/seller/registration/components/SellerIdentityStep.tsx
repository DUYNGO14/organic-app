import { useTranslation } from "react-i18next";
import { localizeContent } from "@/localization/content";
import { ControlledDateTimeInput, ControlledTextInput } from "@/components/common/FormInputs/index";
import { useAppColors } from "@/hooks/use-app-colors";
import { Image } from "expo-image";
import { Camera, Check, ImagePlus } from "lucide-react-native";
import type { Control } from "react-hook-form";
import { Pressable, Text, View, type LayoutChangeEvent } from "react-native";
import type { SellerRegistrationValues } from "../schemas/seller-registration.schema";
import { latestAdultBirthDate } from "../../../account/shared/utils/age-validation";

type Props = {
  control: Control<SellerRegistrationValues>;
  front: string | null;
  back: string | null;
  frontSaved: boolean;
  backSaved: boolean;
  onAddPhoto: (side: "front" | "back", source: "camera" | "library") => void;
  onRemovePhoto: (side: "front" | "back") => void;
  onShowGuide: (side: "front" | "back") => void;
  onAddressFocus: () => void;
  onSectionPosition: (y: number) => void;
  onFieldPosition: (key: "idNumber" | "birthDate" | "fullName" | "address", y: number) => void;
};

export function SellerIdentityStep({ control, front, back, frontSaved, backSaved, onAddPhoto, onRemovePhoto, onShowGuide, onAddressFocus, onSectionPosition, onFieldPosition }: Props) {
  useTranslation();
  const colors = useAppColors();
  const locate = (key: "idNumber" | "birthDate" | "fullName" | "address") => (event: LayoutChangeEvent) => onFieldPosition(key, event.nativeEvent.layout.y);

  function photoCard(side: "front" | "back") {
    const uri = side === "front" ? front : back;
    const saved = side === "front" ? frontSaved : backSaved;
    const title = localizeContent(side === "front" ? "Mặt trước CCCD" : "Mặt sau CCCD");
    return <View className="mb-4 rounded-lg border border-card-border bg-surface p-2">
      <View className="mb-3 flex-row items-center justify-between">
        <Text className="font-vietnam text-label-lg text-ink">{title}</Text>
        {uri || saved ? <View className="flex-row items-center gap-1 rounded-full bg-secondary-container px-3 py-1"><Check color={colors.primary} size={14} /><Text className="font-vietnam text-label-sm text-primary">{saved ? localizeContent("Đã lưu") : localizeContent("Đã thêm")}</Text></View> : null}
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel={`${localizeContent("Thêm ảnh")} ${title}`} onPress={() => onAddPhoto(side, "library")} className="h-48 items-center justify-center overflow-hidden rounded-md border border-border-strong bg-surface-container-low">
        {uri ? <Image source={{ uri }} contentFit="contain" style={{ width: "100%", height: "100%" }} /> : <View className="items-center gap-2"><ImagePlus color={colors.primary} size={32} /><Text className="font-vietnam text-label-md text-primary">{saved ? localizeContent("Ảnh đã lưu · Chọn ảnh để thay") : localizeContent("Chọn ảnh từ thư viện")}</Text></View>}
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={`${localizeContent("Chụp ảnh")} ${title}`} onPress={() => onAddPhoto(side, "camera")} className="mt-3 min-h-11 flex-row items-center justify-center gap-2 rounded border border-primary bg-surface">
        <Camera color={colors.primary} size={18} /><Text className="font-vietnam text-label-md text-primary">{localizeContent("Chụp ảnh bằng camera")}</Text>
      </Pressable>
      <View className="mt-3 flex-row justify-between">
        <Pressable accessibilityRole="button" onPress={() => onShowGuide(side)} className="min-h-11 justify-center"><Text className="font-vietnam text-label-md text-primary">{localizeContent("Xem mẫu và hướng dẫn")}</Text></Pressable>
        {uri || saved ? <Pressable accessibilityRole="button" accessibilityLabel={`${localizeContent("Xóa ảnh")} ${title}`} onPress={() => onRemovePhoto(side)}><Text className="font-vietnam text-label-md text-danger">{localizeContent("Xóa")}</Text></Pressable> : null}
      </View>
    </View>;
  }

  return <>
    {photoCard("front")}
    {photoCard("back")}
    <View onLayout={(event) => onSectionPosition(event.nativeEvent.layout.y)} className="mb-4 rounded-lg border border-card-border bg-surface p-4">
      <Text className="mb-3 font-vietnam text-title-md text-ink">{localizeContent("Thông tin trên CCCD")}</Text>
      <View onLayout={locate("idNumber")}><ControlledTextInput control={control} name="idNumber" label={localizeContent("Số CCCD")} type="number" keyboardType="number-pad" maxLength={12} required /></View>
      <View className="h-3" />
      <View onLayout={locate("birthDate")}><ControlledDateTimeInput control={control} name="birthDate" label={localizeContent("Ngày sinh")} placeholder={localizeContent("Chọn ngày sinh")} pickerTitle={localizeContent("Chọn ngày sinh")} helperText={localizeContent("Năm sinh phải cách năm hiện tại ít nhất 18 năm")} required mode="date" maximumDate={latestAdultBirthDate()} /></View>
      <View className="h-3" />
      <View onLayout={locate("fullName")}><ControlledTextInput control={control} name="fullName" label={localizeContent("Họ và tên")} autoCapitalize="words" maxLength={150} required /></View>
      <View className="h-3" />
      <View onLayout={locate("address")}><ControlledTextInput control={control} name="address" label={localizeContent("Địa chỉ thường trú")} multiline scrollEnabled={false} maxLength={200} onFocus={onAddressFocus} style={{ minHeight: 96, textAlignVertical: "top" }} required /></View>
    </View>
  </>;
}
