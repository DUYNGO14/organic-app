import { useTranslation } from "react-i18next";
import type { AppColors } from "@/hooks/use-app-colors";
import { AlarmClock, BadgeCheck, Drumstick, Leaf, RefreshCw, ShieldCheck } from "lucide-react-native";
import { Text, View, useWindowDimensions } from "react-native";
import { DetailCard } from "@/features/products/components/product-detail/DetailCard";

const commitments = [
  { Icon: AlarmClock, title: "products.freshlyHarvestedEveryMorning", note: "products.packedPromptlyToPreserveCrispnessAnd" },
  { Icon: Leaf, title: "products.grownToOrganicStandards", note: "products.wePrioritizeSafeAndSustainableGrowing" },
  { Icon: RefreshCw, title: "products.afterSalesSupport", note: "products.reviewTheReturnsAndRefundsPolicy" },
];

const chickenCommitments = [
  { Icon: Drumstick, title: "products.herbFedPoultry", note: "products.herbFedPoultryDescription" },
  { Icon: BadgeCheck, title: "products.organicCertification", note: "products.organicCertificationDescription" },
  { Icon: RefreshCw, title: "products.afterSalesSupport", note: "products.reviewTheReturnsAndRefundsPolicy" },
];

export function ProductCommitmentsCard({ colors, isThienThaoChicken = false }: { colors: AppColors; isThienThaoChicken?: boolean }) {
  const { t } = useTranslation();
  const { width, fontScale } = useWindowDimensions();
  const compact = width < 400 || fontScale > 1.15;
  const items = isThienThaoChicken ? chickenCommitments : commitments;
  return (
    <DetailCard>
      <View className={`mb-3 gap-2 ${compact ? "" : "flex-row items-center justify-between"}`}>
        <View className="min-w-0 flex-row items-start gap-2">
          <ShieldCheck color={colors.primary} size={20} />
          <Text className="min-w-0 flex-1 font-vietnam text-title-md text-ink">
            {t(isThienThaoChicken ? "products.poultryCommitments" : "products.ourFarmingCommitments")}
          </Text>
        </View>
        <Text className={`font-vietnam text-label-sm uppercase text-secondary ${compact ? "self-start" : "shrink text-right"}`}>
          {t(isThienThaoChicken ? "products.threePoultryCommitments" : "products.threeGrowingCommitments")}
        </Text>
      </View>
      {items.map(({ Icon, title, note }) => (
        <View key={t(title)} className="mb-2.5 flex-row items-start gap-3 rounded-xl bg-surface-container-low p-3 last:mb-0">
          <View className="h-10 w-10 items-center justify-center rounded-full bg-secondary-container"><Icon color={colors.secondary} size={20} /></View>
          <View className="min-w-0 flex-1"><Text className="font-vietnam text-body-emphasis text-ink">{t(title)}</Text><Text className="mt-1 font-vietnam text-body-md text-muted">{t(note)}</Text></View>
        </View>
      ))}
    </DetailCard>
  );
}
