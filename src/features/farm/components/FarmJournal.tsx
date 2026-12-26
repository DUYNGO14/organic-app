import { PrimaryBtn } from "@/components/common";
import { featuredStory, stories, type FarmStory } from "@/fixtures/farm/farm.data";
import { useAppColors } from "@/hooks/use-app-colors";
import { useAppTranslation } from "@/localization/content";
import { Image } from "expo-image";
import {
  ArrowRight,
  BookOpen,
  Leaf
} from "lucide-react-native";
import { Pressable, StyleSheet, Text, View } from "react-native";

export function FarmJournal({ onOpen }: { onOpen: (story: FarmStory) => void }) {
  const { t, localize } = useAppTranslation();
  const colors = useAppColors();
  return (
    <View className="gap-3">
      <View className="flex-row items-center gap-2">
        <View className="min-w-0 flex-1 gap-1">
          <Text accessibilityRole="header" className="font-vietnam text-headline-md text-ink">{t("farm.harvestNewsAndStories")}</Text>
          <Text className="font-vietnam text-body-md text-muted">{t("farm.harvestUpdatesAndOrganicGrowingTechniques")}</Text>
        </View>
        <View className="h-10 w-10 items-center justify-center rounded-full bg-surface-container">
          <BookOpen color={colors.primary} size={21} />
        </View>
      </View>
      <View className="overflow-hidden rounded-lg border border-card-border bg-surface">
        <View className="aspect-[2/1] bg-surface-container p-3">
          <Image source={featuredStory.image} contentFit="cover" style={StyleSheet.absoluteFill} />
          <Text className="self-start rounded-full bg-primary px-3 py-1 font-vietnam text-label-md uppercase text-on-primary">
            {localize(featuredStory.label)}
          </Text>
        </View>
        <View className="gap-2 p-4">
          <Text className="font-vietnam text-label-md text-muted">{t("farm.by", { author: localize(featuredStory.author), location: featuredStory.location })}</Text>
          <Text className="font-vietnam text-headline-sm text-ink">{localize(featuredStory.title)}</Text>
          <Text numberOfLines={2} className="font-vietnam text-body-md text-muted">{localize(featuredStory.description)}</Text>
          <View className="flex-row flex-wrap items-center justify-between gap-x-2 border-t border-border pt-1">
            <View className="flex-row items-center gap-1">
              <Leaf color={colors.primary} size={16} />
              <Text className="font-vietnam text-label-md text-primary">{t("farm.sweetness128Bx")}</Text>
            </View>
            <PrimaryBtn title={t("farm.readTheStory")} variant="ghost" className="px-1" onPress={() => onOpen(featuredStory)}
              trailingIcon={<ArrowRight color={colors.primary} size={16} />} />
          </View>
        </View>
      </View>
      {stories.map((story) => (
        <Pressable
          key={localize(story.title)}
          accessibilityRole="button"
          onPress={() => onOpen(story)}
          className="min-h-12 flex-row items-center gap-3 rounded-lg border border-card-border bg-surface p-3 active:bg-surface-soft"
        >
          <View className="h-20 w-20 overflow-hidden rounded-md bg-surface-container">
            <Image source={story.image} contentFit="cover" style={StyleSheet.absoluteFill} />
          </View>
          <View className="min-w-0 flex-1 gap-1">
            {story.tags?.length ? (
              <Text className="font-vietnam text-label-md text-primary">{story.tags.map((tag) => localize(tag)).join("  ")}</Text>
            ) : null}
            <Text className="font-vietnam text-body-emphasis text-ink">{localize(story.title)}</Text>
            <Text className="font-vietnam text-label-sm text-muted">{localize(story.author)}</Text>
          </View>
        </Pressable>
      ))}
    </View>
  );
}
