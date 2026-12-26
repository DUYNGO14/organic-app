import { Text, View } from 'react-native';

export function SellerDemoNotice() {
  return <View className="mx-4 my-3 flex-row items-center gap-2 rounded-md bg-primary-container px-3 py-2">
    <View className="h-2 w-2 rounded-full bg-primary" />
    <View className="flex-1"><Text className="font-vietnam text-label-sm text-primary">DỮ LIỆU MINH HỌA</Text>
      <Text className="font-vietnam text-body-sm text-muted">Thao tác chỉ mô phỏng trong phiên này.</Text></View>
  </View>;
}
