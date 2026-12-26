import { useTranslation } from "react-i18next";
import { localizeContent } from "@/localization/content";
import { ControlledTextInput, FormField } from "@/components/forms";
import { useAppColors } from "@/hooks/use-app-colors";
import { Building2, Store, UserRound } from "lucide-react-native";
import { useController, type Control } from "react-hook-form";
import { Pressable, Text, View } from "react-native";
import type { SellerRegistrationValues } from "@/features/seller/registration/schemas/seller-registration.schema";
import type { SellerOnboardingConfig } from "@/features/seller/contracts/seller-onboarding.schema";
import { SellerBusinessDetails } from "@/features/seller/registration/components/SellerBusinessDetails";
import { StoreNamePreview } from "@/features/seller/registration/components/SellerRegistrationDetails";

const businessTypes = [
  { title: "Cá nhân", detail: "Chỉ mình bạn, không đăng ký hoặc thành lập doanh nghiệp chính thức", Icon: UserRound },
  { title: "Hộ kinh doanh", detail: "Doanh nghiệp quy mô nhỏ hoạt động dưới danh nghĩa cá nhân hoặc gia đình", Icon: Store },
  { title: "Doanh nghiệp", detail: "Thực thể kinh doanh đã đăng ký riêng biệt với chủ sở hữu", Icon: Building2 },
];

export function SellerStoreStep({ control, name, onFieldPosition }: { control: Control<SellerRegistrationValues>; name: string; onFieldPosition: (y: number) => void }) {
  useTranslation();
  return <View className="gap-5">
    <View onLayout={(event) => onFieldPosition(event.nativeEvent.layout.y)}><ControlledTextInput control={control} name="name" label={localizeContent("uiText.shopName", "Tên cửa hàng")} maxLength={120} required /></View>
    <Text className="-mt-3 text-right font-vietnam text-body-sm text-muted">{name.length}/120</Text>
    <StoreNamePreview name={name} />
  </View>;
}

export function SellerBusinessStep({ control, business, config, onBusinessPosition, onFieldPosition }: {
  control: Control<SellerRegistrationValues>;
  business: string;
  config: SellerOnboardingConfig;
  onBusinessPosition: (y: number) => void;
  onFieldPosition: (key: keyof SellerRegistrationValues, y: number) => void;
}) {
  const colors = useAppColors();
  const { field, fieldState } = useController({ control, name: "business" });
  return <View onLayout={(event) => onBusinessPosition(event.nativeEvent.layout.y)}>
    <FormField error={fieldState.error?.message}>
      <View>
        {businessTypes.map(({ title, detail, Icon }, index) => <Pressable
          key={title}
          ref={index === 0 ? field.ref : undefined}
          accessibilityRole="radio"
          accessibilityLabel={title}
          accessibilityHint={fieldState.error?.message}
          accessibilityState={{ checked: field.value === title }}
          onPress={() => { field.onChange(title); field.onBlur(); }}
          className={`mb-3 flex-row items-start gap-3 rounded-lg border p-4 ${field.value === title ? "border-primary bg-surface" : "border-card-border bg-surface"}`}
        >
          <View className="mt-1 h-5 w-5 items-center justify-center rounded-full border border-primary">
            {field.value === title ? <View className="h-2.5 w-2.5 rounded-full bg-primary" /> : null}
          </View>
          <View className="flex-1"><Text className="font-vietnam text-title-md text-ink">{title}</Text><Text className="mt-1 font-vietnam text-body-md text-muted">{detail}</Text></View>
          <View className="h-12 w-12 items-center justify-center rounded-md bg-primary-container"><Icon color={colors.primary} size={24} /></View>
        </Pressable>)}
      </View>
    </FormField>
    {business === "Hộ kinh doanh" || business === "Doanh nghiệp" ? <SellerBusinessDetails control={control} business={business} config={config} onFieldPosition={onFieldPosition} /> : null}
  </View>;
}
