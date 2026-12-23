import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import * as Clipboard from "expo-clipboard";
import { Copy } from "lucide-react-native";
import { useAppColors } from "@/hooks/use-app-colors";

export function SellerShopLink({ slug }: { slug?: string | null }) {
  const colors = useAppColors();
  const [feedback, setFeedback] = useState<"copied" | "error" | null>(null);
  const shopUrl = slug?.trim()
    ? `https://t.adigo.com.vn/${encodeURIComponent(slug.trim())}`
    : "";

  async function copyLink() {
    if (!shopUrl) return;
    try {
      const copied = await Clipboard.setStringAsync(shopUrl);
      setFeedback(copied ? "copied" : "error");
    } catch {
      setFeedback("error");
    }
  }

  return (
    <View className="gap-2">
      <Text className="font-vietnam text-label-md text-ink">
        Đường dẫn cửa hàng
      </Text>
      <View className="min-h-12 flex-row items-center rounded border border-border-strong bg-surface-soft pl-3">
        <Text selectable className="flex-1 font-vietnam text-body-sm text-ink">
          {shopUrl || "Chưa có đường dẫn cửa hàng"}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Sao chép đường dẫn cửa hàng"
          accessibilityState={{ disabled: !shopUrl }}
          disabled={!shopUrl}
          onPress={() => void copyLink()}
          className="h-12 w-12 items-center justify-center rounded active:bg-primary-container"
        >
          <Copy size={20} color={shopUrl ? colors.primary : colors.muted} />
        </Pressable>
      </View>
      {feedback ? (
        <Text
          accessibilityLiveRegion="polite"
          className={`font-vietnam text-body-sm ${feedback === "copied" ? "text-primary" : "text-danger"}`}
        >
          {feedback === "copied"
            ? "Đã sao chép đường dẫn cửa hàng."
            : "Không thể sao chép đường dẫn. Vui lòng thử lại."}
        </Text>
      ) : null}
    </View>
  );
}
