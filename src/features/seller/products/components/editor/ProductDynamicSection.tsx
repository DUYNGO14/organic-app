import { useState } from 'react';
import { Pressable, Text, View, useWindowDimensions } from 'react-native';
import { ChevronDown, ChevronUp } from 'lucide-react-native';
import { useAppColors } from '@/hooks/use-app-colors';
import { ProductSection } from '@/features/seller/products/components/shared/ProductSection';
import { ProductDynamicField } from '@/features/seller/products/components/fields/ProductDynamicField';
import { ProductLookupField } from '@/features/seller/products/components/fields/ProductLookupField';
import { useProductEditor } from '@/features/seller/products/contexts/product-editor-context';
export function ProductDynamicSection({ section }: { section: 'attributes' | 'compliance' }) {
  const { schema, issues } = useProductEditor(), [expanded, setExpanded] = useState(false), colors = useAppColors();
  const { width, fontScale } = useWindowDimensions(), twoColumns = width / fontScale >= 400;
  const order: Record<string, number> = { REQUIRED: 0, PRIMARY: 1, OPTIONAL: 2 };
  const fields = [...(schema?.fields ?? [])].filter(row => row.field.section === (section === 'attributes' ? 'ATTRIBUTE' : 'COMPLIANCE')).sort((a, b) => (order[a.group] ?? 3) - (order[b.group] ?? 3) || a.sortOrder - b.sortOrder);
  const required = section === 'compliance' ? fields : fields.filter(row => row.required || row.group === 'REQUIRED');
  const extra = section === 'compliance' ? [] : fields.filter(row => !required.includes(row));
  const open = expanded || extra.some(row => issues.some(issue => issue.fieldPath === `${section}.${row.fieldId}`));
  const Arrow = open ? ChevronUp : ChevronDown;
  return <ProductSection path={section} title={section === 'attributes' ? 'Thuộc tính sản phẩm' : 'Thông tin tuân thủ'}
    subtitle={section === 'attributes' ? 'Thông tin xuất xứ và tổ chức chịu trách nhiệm hàng hóa.' : 'Giấy phép an toàn thực phẩm hoặc chứng nhận nông sản sạch.'}>
    {required.map(row => <ProductDynamicField key={row.fieldId} row={row} section={section} />)}
    {section === 'attributes' ? <>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} onPress={() => setExpanded(!open)} className="min-h-12 flex-row items-center justify-between rounded border border-border bg-surface-container px-3 py-2">
        <Text className="font-vietnam text-label-md text-primary">{open ? 'Ẩn thuộc tính bổ sung' : `Thuộc tính bổ sung (${extra.length})`}</Text><Arrow size={18} color={colors.primary} />
      </Pressable>
      {open ? <View className="flex-row flex-wrap gap-y-4">{extra.map((row, index) => {
        const wide = !twoColumns || ['TEXTAREA', 'IMAGE', 'FILE', 'NUMBER_WITH_UNIT'].includes(row.field.dataType);
        return <View key={row.fieldId} style={{ width: wide ? '100%' : '50%', paddingRight: wide || index % 2 ? 0 : 6, paddingLeft: wide || index % 2 === 0 ? 0 : 6 }}><ProductDynamicField row={row} section={section} compact={!wide} /></View>;
      })}<View className="mt-4 w-full"><ProductLookupField type="origin" /></View></View> : null}
    </> : null}
    {!fields.length ? <Text className="font-vietnam text-body-sm text-muted">Không có thông tin bổ sung bắt buộc.</Text> : null}
  </ProductSection>;
}
