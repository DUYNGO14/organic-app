import type { ReactNode } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { KeyboardAwareScrollView } from 'react-native-keyboard-controller';
import { PrimaryBtn } from '@/components/common';
import { StackHeader } from '@/components/layout';
import { useAppColors } from '@/hooks/use-app-colors';
import { useLogisticsAccess } from '@/features/seller/logistics/hooks/use-logistics';
import { logisticsError, logisticsErrorCode } from '@/features/seller/logistics/utils/logistics-errors';
import { router } from 'expo-router';

type Props = {
  title: string; children?: ReactNode; footer?: ReactNode; scroll?: boolean;
  loading?: boolean; error?: unknown; onRetry?: () => void; rightAction?: ReactNode;
};
export function LogisticsPage({ title, children, footer, scroll = true, loading, error, onRetry, rightAction }: Props) {
  const { active, status } = useLogisticsAccess(), colors = useAppColors();
  const failure = status.error ?? error;
  const waiting = !failure && (status.isPending || (active && loading));
  const blocked = !status.isPending && !active;
  return <SafeAreaView className="flex-1 bg-surface-container-low" edges={['top', 'bottom']}>
    <StackHeader title={title} rightAction={active ? rightAction : undefined} />
    {waiting || failure || blocked ? <View className="flex-1 items-center justify-center gap-4 px-6">
      {waiting ? <ActivityIndicator color={colors.primary} /> : <>
        <Text accessibilityRole="alert" className="text-center font-vietnam text-body-md text-muted">
          {failure ? logisticsError(failure) : 'Quản lý kho dành cho nhà bán hàng đang hoạt động.'}
        </Text>
        {failure ? <PrimaryBtn title="Thử lại" variant="secondary" onPress={() => { void status.refetch(); onRetry?.(); }} /> : null}
        {logisticsErrorCode(failure) === 'WAREHOUSE_NOT_FOUND' ? <PrimaryBtn title="Về danh sách kho" variant="ghost" onPress={() => router.dismissTo('/seller-warehouse')} /> : null}
      </>}
    </View> : <>
      {scroll ? <KeyboardAwareScrollView bottomOffset={24} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag" contentContainerStyle={{ padding: 16, paddingBottom: 32 }}>
        <View className="gap-4">{children}</View>
      </KeyboardAwareScrollView> : children}
      {footer ? <View className="border-t border-border bg-surface px-4 py-3">{footer}</View> : null}
    </>}
  </SafeAreaView>;
}
