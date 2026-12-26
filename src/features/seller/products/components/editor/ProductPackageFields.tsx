import { Text, View, useWindowDimensions } from 'react-native';
import { useFormContext, useWatch } from 'react-hook-form';
import { SelectInput } from '@/components/forms';
import type { ProductDraft } from '@/features/seller/products/schemas/product-draft.schema';
import { useProductEditor } from '@/features/seller/products/contexts/product-editor-context';
import { ProductFormInput } from '@/features/seller/products/components/fields/ProductFormInput';
import { useProductFieldError } from '@/features/seller/products/hooks/use-product-field-error';

export function ProductPackageFields() {
  const { control, setValue } = useFormContext<ProductDraft>();
  const shipping = useWatch({ control, name: 'shipping' });
  const { disabled } = useProductEditor();
  const unitError = useProductFieldError('shipping.weightUnit');
  const { width, fontScale } = useWindowDimensions(), row = width / fontScale >= 320;
  return <>
      <View className="gap-2">
        <Text className="font-vietnam text-label-md text-ink">
          Trọng lượng kiện hàng <Text className="text-danger">*</Text>
        </Text>
        <View className={row ? "flex-row gap-2" : "gap-2"}>
          <View className={row ? "w-36" : ""}>
            <SelectInput
              value={shipping.weightUnit ?? "kg"}
              error={unitError}
              options={[
                { value: "g", label: "Gam (g)" },
                { value: "kg", label: "Kg (kg)" },
              ]}
              disabled={disabled}
              accessibilityLabel="Đơn vị trọng lượng"
              onChange={(unit) => {
                if (unit === "g" || unit === "kg")
                  setValue("shipping.weightUnit", unit, { shouldDirty: true });
              }}
            />
          </View>
          <View className="flex-1">
            <ProductFormInput
              name="shipping.weight"
              label=""
              placeholder="Trọng lượng"
              numeric
            />
          </View>
        </View>
      </View>
      <View className="gap-2">
        <Text className="font-vietnam text-label-md text-ink">
          Kích thước kiện hàng
        </Text>
        <View className={row ? "flex-row gap-2" : "gap-2"}>
          {(["lengthCm", "widthCm", "heightCm"] as const).map((key, index) => (
            <View key={key} className="flex-1">
              <ProductFormInput
                name={`shipping.${key}`}
                label=""
                placeholder={["Dài", "Rộng", "Cao"][index]}
                suffix="cm"
                numeric
              />
            </View>
          ))}
        </View>
      </View>

  </>;
}
