import type { ReactNode } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StackHeader } from '@/components/layout';
import { PrimaryBtn } from '@/components/common';
import { useAppColors } from '@/hooks/use-app-colors';
import { useSellerStatus } from '@/features/seller/shared/hooks/use-seller-status';
import { SellerDemoNotice } from '@/features/seller/shared/components/SellerDemoNotice';

export function SellerDemoScreen({ title, children }: { title: string; children: ReactNode }) {
  const query = useSellerStatus(), colors = useAppColors();
  return <SafeAreaView edges={['top', 'bottom']} className="flex-1 bg-surface">
    <StackHeader title={title} />
    {query.isPending ? <View className="flex-1 items-center justify-center"><ActivityIndicator color={colors.primary} /></View>
      : query.isError ? <View className="gap-3 p-4"><Text className="font-vietnam text-body-md text-danger">Không tải được thông tin gian hàng.</Text><PrimaryBtn title="Thử lại" onPress={() => void query.refetch()} /></View>
        : query.data?.seller?.status !== 'ACTIVE' ? <Text className="p-4 font-vietnam text-body-md text-muted">Chức năng khả dụng khi gian hàng được kích hoạt.</Text>
          : <><SellerDemoNotice />{children}</>}
  </SafeAreaView>;
}
