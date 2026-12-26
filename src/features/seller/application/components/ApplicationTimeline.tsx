import { useTranslation } from "react-i18next";
import { localizeContent } from "@/localization/content";
import { Text, View } from "react-native";
import type { SellerApplication } from "@/features/seller/contracts/seller-application.schema";
import { sellerDate } from "@/features/seller/shared/utils/seller-presentation";
import { statusPresentation, timelineActionLabels } from "@/features/seller/shared/components/application-status-presentation";

export function ApplicationTimeline({ status, timeline, reason }: {
  status: SellerApplication["status"];
  timeline: SellerApplication["timeline"];
  reason?: string | null;
}) {
  useTranslation();
  const current = statusPresentation[status];
  const events = [...(timeline ?? [])].sort((a, b) =>
    (b.createdAt ?? "").localeCompare(a.createdAt ?? ""));
  const entries = events.length ? events : [{
    id: status, action: status, createdAt: undefined,
  }];
  return <View className="mx-4 mb-8 rounded-xl bg-surface-soft p-4">
    {entries.map((event, index) => {
      const active = index === 0;
      const eventStatus = active ? status : event.toStatus;
      const presentation = eventStatus && eventStatus in statusPresentation
        ? statusPresentation[eventStatus as SellerApplication["status"]] : current;
      const Icon = presentation.icon;
      const label = timelineActionLabels[event.action] ?? presentation.label;
      const details = active && status === "CHANGES_REQUIRED" && reason
        ? reason : presentation.description;
      return <View key={event.id} className="flex-row gap-3">
        <View className="w-8 items-center">
          <View className={`h-8 w-8 items-center justify-center rounded-full ${presentation.tone}`}>
            <Icon size={16} color={presentation.color.includes("warning") ? "#92400E" :
              presentation.color.includes("danger") ? "#BA1A1A" :
              presentation.color.includes("primary") ? "#006B35" : "#6B7280"} />
          </View>
          {index < entries.length - 1 ? <View className="my-1 min-h-5 w-px flex-1 bg-border" /> : null}
        </View>
        <View className="flex-1 gap-1 pb-5">
          <View className="flex-row flex-wrap items-center justify-between gap-2">
            <Text className="flex-1 font-vietnam text-body-emphasis text-ink">{localizeContent(label)}</Text>
            {active ? <Text className="rounded-full bg-warning-container px-2 py-0.5 font-vietnam text-label-sm text-warning">{localizeContent("uiText.current", "Hiện tại")}</Text> : null}
          </View>
          <Text className="font-vietnam text-body-sm text-muted">{localizeContent(details)}</Text>
          {event.createdAt ? <Text className="font-vietnam text-label-sm text-muted">{sellerDate(event.createdAt, true)}</Text> : null}
        </View>
      </View>;
    })}
  </View>;
}
