import { ActivityIndicator, Text, View } from 'react-native';
import { PackageOpen } from 'lucide-react-native';
import { PrimaryBtn } from '@/components/common';
import { useAppColors } from '@/hooks/use-app-colors';

export function SellerProductListEmpty({ loading, error, filtered, onRetry }: {
  loading: boolean; error: boolean; filtered: boolean; onRetry: () => void;
}) {
  const colors = useAppColors();
  return <View className="items-center justify-center gap-3 px-6 py-16">
    {loading ? <ActivityIndicator color={colors.primary} /> : <PackageOpen size={40} color={colors.muted} />}
    <Text accessibilityRole={error ? 'alert' : undefined} className="text-center font-vietnam text-label-lg text-ink">{loading ? 'Đang tải sản phẩm…' : error ? 'Không tải được danh sách sản phẩm' : filtered ? 'Không tìm thấy sản phẩm phù hợp' : 'Shop chưa có sản phẩm'}</Text>
    <Text className="text-center font-vietnam text-body-sm text-muted">{error ? 'Kéo xuống hoặc thử lại để tải danh sách mới.' : loading ? 'Vui lòng chờ trong giây lát.' : filtered ? 'Thử từ khóa hoặc bộ lọc khác.' : 'Thêm sản phẩm đầu tiên để bắt đầu bán hàng.'}</Text>
    {error ? <PrimaryBtn title="Thử lại" variant="secondary" onPress={onRetry} /> : null}
  </View>;
}
