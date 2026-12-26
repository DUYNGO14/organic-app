import { IconButton } from "@/components/common";
import { useAppColors } from "@/hooks/use-app-colors";
import { X } from "lucide-react-native";
import { Modal, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ShopPhoto } from "@/features/marketplace/components/shop/ShopPhoto";

export function ShopReviewPhotoViewer({ source, onClose }: { source: string; onClose: () => void }) {
  const colors = useAppColors();
  return <Modal visible animationType="fade" onRequestClose={onClose}>
    <SafeAreaView className="flex-1 bg-photo-scrim">
      <View className="items-end px-3"><IconButton label="Đóng ảnh đánh giá" size="lg" icon={<X size={24} color={colors.onPhoto} />} onPress={onClose} /></View>
      <View className="flex-1"><ShopPhoto source={source} label="Ảnh đánh giá" contain /></View>
    </SafeAreaView>
  </Modal>;
}
