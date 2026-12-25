import { IconButton, SearchInput } from "@/components/common";
import { StackHeader } from "@/components/layout";
import { useAppColors } from "@/hooks/use-app-colors";
import { useMemo, useState } from "react";
import { Linking, Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import {
  ChevronDown,
  ChevronUp,
  Headphones,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from "lucide-react-native";

const faqItems = [
  {
    id: "tracking",
    question: "Làm sao để kiểm tra đơn hàng đang giao?",
    answer: "Mở mục Đơn hàng, chọn đơn đang giao để xem trạng thái và thông tin vận chuyển. Thông tin tài xế sẽ hiển thị khi đơn được bàn giao cho đơn vị vận chuyển.",
  },
  {
    id: "refund",
    question: "Chính sách hoàn tiền của ADIGO như thế nào?",
    answer: "Nếu đơn đã thanh toán bị hủy hoặc phát sinh sự cố được xác nhận, khoản hoàn tiền sẽ được xử lý về phương thức thanh toán ban đầu theo thời gian của ngân hàng hoặc ví điện tử.",
  },
  {
    id: "returns",
    question: "Nông sản không đúng cam kết thì đổi trả ra sao?",
    answer: "Bạn hãy giữ lại sản phẩm, chụp ảnh tình trạng nhận hàng và gửi yêu cầu hỗ trợ trong mục Đơn hàng. ADIGO sẽ hướng dẫn bước tiếp theo theo chính sách đổi trả.",
  },
  {
    id: "voucher",
    question: "Có thể áp dụng nhiều voucher trong một đơn không?",
    answer: "Tùy điều kiện của từng mã. Ở bước thanh toán, hệ thống hiển thị các voucher phù hợp và mức giảm dự kiến trước khi bạn đặt đơn.",
  },
] as const;

export function SupportCenterScreen() {
  const colors = useAppColors();
  const [query, setQuery] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const visibleFaq = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase("vi-VN");
    return normalized ? faqItems.filter((item) => `${item.question} ${item.answer}`.toLocaleLowerCase("vi-VN").includes(normalized)) : faqItems;
  }, [query]);

  function callSupport() {
    void Linking.openURL("tel:18006886").catch(() => Toast.show({
      type: "info", text1: "Không thể mở ứng dụng gọi điện", text2: "Bạn có thể gọi ADIGO theo số 1800 6886.",
    }));
  }

  function showChannelNotice(channel: string) {
    Toast.show({ type: "info", text1: channel, text2: "Kênh này hiện chưa kết nối. Vui lòng gọi tổng đài 1800 6886." });
  }

  return <SafeAreaView testID="support-center-screen" className="flex-1 bg-surface-soft" edges={["top", "bottom", "left", "right"]}>
    <StackHeader title="Trung tâm hỗ trợ" rightAction={<IconButton label="Xóa tìm kiếm" icon={<Text className="font-vietnam text-label-sm text-primary">FAQ</Text>} onPress={() => setQuery("")} />} />
    <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 12, paddingBottom: 24, gap: 12 }}>
      <SearchInput accessibilityLabel="Tìm kiếm câu hỏi hỗ trợ" inputWrapperClassName="rounded-lg" value={query}
        onChangeText={setQuery} onClear={() => setQuery("")} placeholder="Tìm câu hỏi hoặc vấn đề cần hỗ trợ" />

      <View className="gap-2">
        <View className="flex-row gap-2">
          <ContactCard title="Chat trực tuyến" subtitle="Trao đổi với ADIGO" Icon={MessageCircle} onPress={() => showChannelNotice("Chat hỗ trợ")} />
          <ContactCard title="Gọi tổng đài" subtitle="1800 6886 · miễn phí" Icon={Phone} onPress={callSupport} />
        </View>
        <View className="flex-row gap-2">
          <ContactCard title="Email hỗ trợ" subtitle="Gửi yêu cầu cho ADIGO" Icon={Mail} onPress={() => showChannelNotice("Email hỗ trợ")} />
          <ContactCard title="Điểm hỗ trợ" subtitle="Xem hướng dẫn trực tiếp" Icon={MapPin} onPress={() => showChannelNotice("Điểm hỗ trợ trực tiếp")} />
        </View>
      </View>

      <View className="gap-1">
        <Text className="font-vietnam text-label-md text-primary">Câu hỏi thường gặp</Text>
        <Text className="font-vietnam text-body-sm text-muted">Chọn câu hỏi để xem hướng dẫn.</Text>
      </View>
      <View className="overflow-hidden rounded-lg border border-card-border bg-surface">
        {visibleFaq.map((item, index) => {
          const expanded = expandedId === item.id;
          return <View key={item.id} className={index ? "border-t border-card-border" : ""}>
            <Pressable accessibilityRole="button" accessibilityState={{ expanded }} onPress={() => setExpandedId(expanded ? null : item.id)}
              className="min-h-12 flex-row items-center gap-2 px-3 py-3 active:bg-surface-soft">
              <View className="h-6 w-6 items-center justify-center rounded-full bg-primary-container/30">
                <Text className="font-vietnam text-card-label text-primary">?</Text>
              </View>
              <Text className="min-w-0 flex-1 font-vietnam text-label-md text-ink">{item.question}</Text>
              {expanded ? <ChevronUp color={colors.primary} size={18} /> : <ChevronDown color={colors.muted} size={18} />}
            </Pressable>
            {expanded ? <Text className="px-3 pb-3 pl-11 font-vietnam text-body-sm leading-5 text-muted">{item.answer}</Text> : null}
          </View>;
        })}
        {!visibleFaq.length ? <View className="p-4"><Text className="font-vietnam text-body-sm text-muted">Không tìm thấy câu hỏi phù hợp.</Text></View> : null}
      </View>

      <View className="gap-2 rounded-lg border border-primary/15 bg-primary-container/20 p-3">
        <View className="flex-row items-center gap-2">
          <Headphones size={18} color={colors.primary} />
          <View className="min-w-0 flex-1">
            <Text className="font-vietnam text-label-md text-ink">Bạn cần hỗ trợ ngay?</Text>
            <Text className="font-vietnam text-label-sm text-muted">Tổng đài hoạt động mỗi ngày, 7:00–22:00.</Text>
          </View>
        </View>
        <Pressable accessibilityRole="button" onPress={callSupport} className="min-h-11 items-center justify-center rounded-md bg-primary px-3 active:opacity-80">
          <Text className="font-vietnam text-label-md text-on-primary">Gọi tổng đài 1800 6886</Text>
        </Pressable>
      </View>
    </ScrollView>
  </SafeAreaView>;
}

function ContactCard({ title, subtitle, Icon, onPress }: {
  title: string;
  subtitle: string;
  Icon: typeof MessageCircle;
  onPress: () => void;
}) {
  const colors = useAppColors();
  return <Pressable accessibilityRole="button" onPress={onPress} className="min-h-24 min-w-0 flex-1 gap-1 rounded-lg border border-card-border bg-surface p-3 active:bg-surface-container-low">
    <View className="h-8 w-8 items-center justify-center rounded-full bg-primary-container/30"><Icon size={17} color={colors.primary} /></View>
    <Text numberOfLines={1} className="font-vietnam text-label-md text-ink">{title}</Text>
    <Text numberOfLines={1} className="font-vietnam text-card-meta text-muted">{subtitle}</Text>
  </Pressable>;
}
