import { AppSheet } from "@/components/common/BottomSheet";
import { useCurrentUser } from "@/features/auth";
import { useAppColors } from "@/hooks/use-app-colors";
import type { AuthSession } from "@/types/user";
import { BottomSheetScrollView } from "@gorhom/bottom-sheet";
import { Image } from "expo-image";
import { UserRound } from "lucide-react-native";
import { useTranslation } from "react-i18next";
import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const snapPoints = ["60%", "90%"];

export function ProfileInformationSheet({
  session,
  onClose,
}: {
  session: AuthSession;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const colors = useAppColors();
  const { bottom } = useSafeAreaInsets();
  // Read the profile already fetched during sign-in or session restoration.
  const { data: user } = useCurrentUser(false);
  const name = user
    ? `${user.firstName} ${user.lastName}`.trim() || session.userData?.name
    : session.userData?.name;
  const fields = [
    { id: "name", label: t("auth.fullName"), value: name },
    { id: "username", label: t("account.username"), value: user?.username },
    {
      id: "email",
      label: "Email",
      value: user?.email ?? session.userData?.email,
    },
    {
      id: "phone",
      label: t("common.phoneNumber"),
      value: user?.phone ?? session.phone,
    },
  ];

  return (
    <AppSheet
      snapPoints={snapPoints}
      header={{
        title: t("account.accountInformation"),
        actionLabel: t("common.close"),
      }}
      backdropLabel={t("common.close")}
      fullWindowOnIOS
      onDismiss={onClose}
    >
      <BottomSheetScrollView
        contentContainerStyle={{ padding: 16, paddingBottom: bottom + 24 }}
      >
        <View className="w-full max-w-lg gap-4 self-center">
          <View className="h-16 w-16 items-center justify-center self-center overflow-hidden rounded-full bg-primary-container">
            <UserRound color={colors.primary} size={28} />
            {user?.image ? (
              <Image
                accessible={false}
                source={{ uri: user.image }}
                contentFit="cover"
                style={StyleSheet.absoluteFill}
              />
            ) : null}
          </View>
          <View className="overflow-hidden rounded-lg border border-card-border bg-surface-soft px-4">
            {fields.map(({ id, label, value }, index) => (
              <View
                key={id}
                className={
                  index ? "gap-1 border-t border-border py-3" : "gap-1 py-3"
                }
              >
                <Text className="font-vietnam text-label-md text-muted">
                  {label}
                </Text>
                <Text
                  selectable
                  className="font-vietnam text-body-emphasis text-ink"
                >
                  {value?.trim() || t("account.profileValueMissing")}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </BottomSheetScrollView>
    </AppSheet>
  );
}
