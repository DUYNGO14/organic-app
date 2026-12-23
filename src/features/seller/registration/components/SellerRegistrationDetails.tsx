import { useTranslation } from "react-i18next";
import { localizeContent } from "@/localization/content";
import { AppSheet } from "@/components/common/BottomSheet/index";
import { useAppColors } from "@/hooks/use-app-colors";
import { BottomSheetScrollView } from "@gorhom/bottom-sheet";
import { Image } from "expo-image";
import { BadgeCheck, Crop, Lightbulb, Search, Store, Sun, ScanLine, Focus } from "lucide-react-native";
import { Text, View } from "react-native";

export function StoreNamePreview({ name }: { name: string }) {
  useTranslation();
  const colors = useAppColors();
  return <View className="gap-5">
    <View className="rounded-lg border border-border bg-surface-soft p-4">
      <View className="gap-4 rounded-lg border border-card-border bg-surface p-4">
        <View className="flex-row items-center gap-2 rounded-full bg-surface-container-low px-3 py-2"><Search size={17} color={colors.muted}/><Text className="font-vietnam text-body-sm text-muted">{localizeContent("uiText.searchInShop", "Tìm kiếm trong cửa hàng")}</Text></View>
        <View className="flex-row items-center gap-3"><View className="h-12 w-12 items-center justify-center rounded-full bg-primary-container"><Store color={colors.primary} size={25}/></View><View className="flex-1 gap-2"><Text numberOfLines={2} className="font-vietnam text-body-emphasis text-ink">{name.trim() || localizeContent("uiText.yourShopName", "Tên cửa hàng của bạn")}</Text><View className="flex-row gap-2"><View className="h-2 w-20 rounded-full bg-surface-container-high"/><View className="h-2 w-12 rounded-full bg-surface-container-high"/></View></View></View>
      </View>
    </View>
    <View className="flex-row gap-3 rounded-lg bg-surface-container p-4"><Lightbulb color={colors.primary} size={22}/><Text className="flex-1 font-vietnam text-body-sm text-muted">{localizeContent("uiText.youCanEnterATemporaryNameAndChangeItLaterDoNotUseFlagshipOrOfficialInTheShopNameTheNameMustContainLettersAndMayIncludeVietnameseAccents", "Bạn có thể nhập tên tạm thời và đổi tên sau. Không sử dụng “Flagship” hoặc “Official” trong tên cửa hàng. Tên cần có chữ, có thể dùng tiếng Việt có dấu.")}</Text></View>
  </View>;
}

export type DocumentGuideKind =
  | "cccd-front"
  | "cccd-back"
  | "certificate-household"
  | "certificate-company";

const guideContent = {
  "cccd-front": {
    title: "Mẫu mặt trước CCCD",
    description: "Chụp mặt trước CCCD rõ nét, đầy đủ bốn góc và không che thông tin.",
    image: require("../../../../../assets/images/seller/cccd-mt.png"),
    aspectRatio: 1.5,
  },
  "cccd-back": {
    title: "Mẫu mặt sau CCCD",
    description: "Chụp mặt sau CCCD rõ nét, đầy đủ bốn góc và không che thông tin.",
    image: require("../../../../../assets/images/seller/cccd-ms.png"),
    aspectRatio: 1.5,
  },
  "certificate-household": {
    title: "Mẫu giấy chứng nhận đăng ký hộ kinh doanh",
    description: "Chụp hoặc chọn tệp giấy chứng nhận rõ nét, đầy đủ các trang có tên, mã đăng ký và dấu xác nhận.",
    image: require("../../../../../assets/images/seller/dkdn.png"),
    aspectRatio: 596 / 843,
  },
  "certificate-company": {
    title: "Mẫu giấy chứng nhận đăng ký doanh nghiệp",
    description: "Chụp hoặc chọn tệp giấy chứng nhận rõ nét, đầy đủ các trang có tên, mã đăng ký và dấu xác nhận.",
    image: require("../../../../../assets/images/seller/dkdn.png"),
    aspectRatio: 596 / 843,
  },
} as const;

export function DocumentGuide({ kind, onClose }: { kind: DocumentGuideKind; onClose: () => void }) {
  useTranslation();
  const colors = useAppColors();
  const guide = guideContent[kind];
  const isCertificate = kind.startsWith("certificate");
  const cautions = isCertificate
    ? [
        { Icon: ScanLine, text: "Không dùng bản scan hoặc ảnh chụp màn hình mờ" },
        { Icon: Sun, text: "Không bị lóa sáng hoặc bóng" },
        { Icon: Crop, text: "Không cắt mất tên, mã đăng ký hoặc dấu xác nhận" },
        { Icon: Focus, text: "Không bị mờ, nhòe chữ" },
      ]
    : [
        { Icon: ScanLine, text: "Không dùng bản scan / ảnh chụp màn hình" },
        { Icon: Sun, text: "Không bị lóa sáng hoặc bóng" },
        { Icon: Crop, text: "Không bị mất góc hoặc cắt xén" },
        { Icon: Focus, text: "Không bị mờ, nhòe chữ" },
      ];

  return <AppSheet onDismiss={onClose} snapPoints={["90%"]} header={{ title: localizeContent(guide.title) }}>
    <BottomSheetScrollView contentContainerStyle={{ padding: 20, paddingBottom: 32 }}>
      <Text className="mb-5 text-center font-vietnam text-body-md text-muted">{localizeContent(guide.description)}</Text>
      <View className="overflow-hidden rounded-lg border border-border bg-surface-soft">
        <Image source={guide.image} contentFit="contain" accessibilityLabel={localizeContent(guide.title)} style={{ width: "100%", aspectRatio: guide.aspectRatio }} />
      </View>
      <View className="my-5 flex-row items-center justify-center gap-2">
        <BadgeCheck color={colors.primary} size={19} />
        <Text className="font-vietnam text-label-md text-primary">{localizeContent("uiText.clearPhotoShowingAllInformation", "Ảnh rõ nét, đầy đủ thông tin")}</Text>
      </View>
      <View className="gap-3 rounded-lg bg-surface-container p-4">
        <Text className="font-vietnam text-body-emphasis text-ink">{localizeContent("uiText.sizeUpTo10MbPerFile", "Dung lượng: tối đa 10 MB mỗi tệp")}</Text>
        <Text className="font-vietnam text-body-md text-muted">
          {isCertificate ? localizeContent("uiText.formatJpegPngWebpOrPdfUpTo3Files", "Định dạng: JPEG, PNG, WebP hoặc PDF; tối đa 3 tệp") : localizeContent("uiText.formatJpegPngOrWebp", "Định dạng: JPEG, PNG hoặc WebP")}
        </Text>
      </View>
      <Text className="mb-3 mt-6 font-vietnam text-label-md text-muted">{localizeContent("uiText.issuesToAvoid", "CÁC LỖI CẦN TRÁNH")}</Text>
      <View className="flex-row flex-wrap gap-3">
        {cautions.map(({ Icon, text }) => <View key={text} className="min-w-32 flex-1 basis-1/3 gap-3 rounded-lg border border-card-border bg-surface-soft p-3">
          <Icon color={colors.danger} size={25} />
          <Text className="font-vietnam text-body-sm text-ink">{localizeContent(text)}</Text>
        </View>)}
      </View>
    </BottomSheetScrollView>
  </AppSheet>;
}
