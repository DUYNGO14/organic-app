import { Pressable, Text, View } from 'react-native';
import { productSteps } from '@/features/seller/products/utils/product-steps';
export function ProductWizardProgress({ step, visited, busy, onSelect }: { step: number; visited: number; busy: boolean; onSelect: (step: number) => void }) {
  return <View className="flex-row items-center gap-3 bg-surface-soft px-4">
    <View className="flex-1 flex-row gap-1.5">{productSteps.map((title, index) => <Pressable key={title} accessibilityRole="button" accessibilityLabel={`Bước ${index + 1}: ${title}`} accessibilityState={{ selected: step === index, disabled: busy || index > visited }}
      disabled={busy || index > visited} onPress={() => onSelect(index)} className="min-h-12 flex-1 justify-center">
      <View className={`h-1.5 rounded-full ${index <= step ? 'bg-primary' : 'bg-border'}`} />
    </Pressable>)}</View><Text className="font-vietnam text-body-sm text-muted">{step + 1}/5 Bước</Text>
  </View>;
}
