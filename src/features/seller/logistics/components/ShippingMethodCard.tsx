import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Checkbox } from '@/components/common';
import type { ShippingService } from '@/features/seller/logistics/schemas/shipping.schema';
import { shippingPolicyLines } from '@/features/seller/logistics/utils/shipping-display';

export function ShippingMethodCard({ service, enabled, disabled, reason, onChange }: {
  service: ShippingService; enabled: boolean; disabled: boolean; reason?: string; onChange: (enabled: boolean) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const lines = shippingPolicyLines(service);
  return <View className={`gap-3 rounded-lg border p-4 ${enabled ? 'border-primary bg-surface-container-low' : 'border-card-border bg-surface'}`}>
    <Checkbox label={service.name} checked={enabled} disabled={disabled} onCheckedChange={onChange} />
    {lines[0] ? <Text className="font-vietnam text-title-md text-primary">{lines[0]}</Text> : null}
    {lines[1] ? <Text className="font-vietnam text-body-sm text-muted">{lines[1]}</Text> : null}
    {expanded ? <View className="gap-2 border-t border-border pt-3">
      {service.description ? <Text className="font-vietnam text-body-sm text-muted">{service.description}</Text> : null}
      {lines.slice(2).map(line => <Text key={line} className="font-vietnam text-body-sm text-muted">{line}</Text>)}
    </View> : null}
    <Pressable accessibilityRole="button" accessibilityState={{ expanded }} onPress={() => setExpanded(!expanded)} className="min-h-12 justify-center">
      <Text className="font-vietnam text-label-md text-primary">{expanded ? 'Thu gọn điều kiện' : 'Xem COD & giới hạn kiện'}</Text>
    </Pressable>
    {reason ? <Text className="font-vietnam text-body-sm text-warning">{reason}</Text> : null}
  </View>;
}
