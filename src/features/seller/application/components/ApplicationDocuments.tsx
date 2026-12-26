import { mediaUploadApi } from "@/features/media";
import { useAppColors } from "@/hooks/use-app-colors";
import { localizeContent } from "@/localization/content";
import { sellerRegistrationMediaApi } from "@/features/seller/shared/api/seller-registration-media.api";
import * as FileSystem from "expo-file-system/legacy";
import { FileText, RotateCw, X, ZoomIn } from "lucide-react-native";
import { useEffect, useState } from "react";
import { ActivityIndicator, Image, Linking, Modal, Platform, Pressable, Text, View } from "react-native";
import type { SellerApplication } from "@/features/seller/contracts/seller-application.schema";

const labels: Record<string, string> = {
  IDENTITY_FRONT: "CCCD mặt trước", IDENTITY_BACK: "CCCD mặt sau",
  HOUSEHOLD_REGISTRATION: "Chứng nhận đăng ký hộ kinh doanh",
  BUSINESS_REGISTRATION: "Chứng nhận đăng ký doanh nghiệp",
  AUTHORIZATION_DOCUMENT: "Giấy ủy quyền", OTHER: "Giấy tờ khác",
};

function documentExtension(contentType: string) {
  const mime = contentType.split(";", 1)[0].trim().toLowerCase();
  if (mime === "image/png") return "png";
  if (mime === "image/webp") return "webp";
  if (mime === "application/pdf") return "pdf";
  return "jpg";
}

function ApplicationDocumentFile({ applicationId, mediaId, label, onPreview }: {
  applicationId: string; mediaId: string; label: string; onPreview: (uri: string) => void;
}) {
  const colors = useAppColors();
  const [file, setFile] = useState<{ uri: string; mimeType: string }>();
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    let savedUri: string | undefined;
    async function load() {
      try {
        const access = await sellerRegistrationMediaApi.checkApplicationAccess(applicationId, { mediaId });
        if (!access.authorized || !["document", "seller_verification"].includes(access.mediaPurpose ?? "document")) {
          throw new Error("Tệp hồ sơ không được cấp quyền xem.");
        }
        const credentials = await mediaUploadApi.getPrivateReadCredentials(access.mediaPurpose ?? "document");
        const baseDirectory = FileSystem.cacheDirectory;
        if (!baseDirectory) throw new Error("Không thể lưu tệp xem trước trên thiết bị.");

        const temporaryUri = `${baseDirectory}seller-application-${mediaId}.download`;
        const response = await FileSystem.downloadAsync(
          `${credentials.url}${encodeURIComponent(mediaId)}`,
          temporaryUri,
          { headers: { Authorization: `Bearer ${credentials.accessToken}` } },
        );
        if (response.status < 200 || response.status >= 300) throw new Error("Không thể tải tệp hồ sơ.");

        const mimeType = response.headers["Content-Type"] ?? response.headers["content-type"] ?? "application/octet-stream";
        const finalUri = `${baseDirectory}seller-application-${mediaId}.${documentExtension(mimeType)}`;
        await FileSystem.deleteAsync(finalUri, { idempotent: true });
        await FileSystem.moveAsync({ from: response.uri, to: finalUri });
        savedUri = finalUri;
        if (active) {
          setError(false);
          setFile({ uri: finalUri, mimeType: mimeType.split(";", 1)[0].toLowerCase() });
        } else {
          await FileSystem.deleteAsync(finalUri, { idempotent: true });
        }
      } catch {
        if (active) setError(true);
      }
    }

    void load();
    return () => {
      active = false;
      if (savedUri) void FileSystem.deleteAsync(savedUri, { idempotent: true });
    };
  }, [applicationId, mediaId, attempt]);

  async function openFile() {
    if (!file) return;
    const uri = Platform.OS === "android" ? await FileSystem.getContentUriAsync(file.uri) : file.uri;
    await Linking.openURL(uri);
  }

  if (!file && !error) return <View className="min-h-24 flex-1 items-center justify-center gap-2 rounded-lg border border-border bg-surface p-3">
    <ActivityIndicator color={colors.primary} />
    <Text className="text-center font-vietnam text-body-sm text-muted">Đang tải tệp…</Text>
  </View>;

  if (error) return <View className="min-h-24 flex-1 flex-row items-center justify-center gap-2 rounded-lg border border-border bg-surface p-3">
    <Text className="flex-1 font-vietnam text-body-sm text-muted">Không tải được tệp.</Text>
    <Pressable accessibilityRole="button" accessibilityLabel="Thử tải lại tệp" onPress={() => { setError(false); setAttempt(value => value + 1); }}
      className="h-10 w-10 items-center justify-center rounded-full bg-primary-container">
      <RotateCw size={18} color={colors.primary} />
    </Pressable>
  </View>;

  if (!file) return null;
  if (file.mimeType.startsWith("image/")) return <Pressable accessibilityRole="button" accessibilityLabel={`Phóng to ${label}`}
    onPress={() => onPreview(file.uri)} className="min-w-0 flex-1 items-center gap-1.5 active:opacity-80">
    <View className="relative aspect-square w-full overflow-hidden rounded-lg border border-border bg-surface">
      <Image source={{ uri: file.uri }} accessibilityLabel={label} resizeMode="cover" className="h-full w-full" />
      <View className="absolute bottom-2 right-2 h-7 w-7 items-center justify-center rounded-full border border-border bg-surface/95">
        <ZoomIn size={15} color={colors.ink} />
      </View>
    </View>
    <Text numberOfLines={1} className="font-vietnam text-label-sm text-ink">{label}</Text>
  </Pressable>;

  return <Pressable accessibilityRole="button" accessibilityLabel={`Mở ${label}`} onPress={() => void openFile()}
    className="min-h-14 flex-row items-center gap-3 rounded-lg border border-border bg-surface px-3 py-2 active:opacity-70">
    <View className="h-9 w-9 items-center justify-center rounded-full bg-primary-container"><FileText size={18} color={colors.primary} /></View>
    <View className="flex-1"><Text className="font-vietnam text-body-sm text-ink">{label}</Text>
      <Text className="font-vietnam text-label-sm text-muted">Chạm để mở tài liệu</Text></View>
  </Pressable>;
}

export function ApplicationDocuments({ applicationId, documents }: {
  applicationId: string; documents: SellerApplication["documents"];
}) {
  const [previewUri, setPreviewUri] = useState<string>();
  const savedDocuments = documents?.filter(document => document.mediaIds.length) ?? [];
  const identityFiles = [
    ...savedDocuments.filter(document => document.type === "IDENTITY_FRONT").flatMap(document => document.mediaIds.map((mediaId, index) => ({ mediaId, label: index ? "CCCD mặt trước" : "CCCD mặt trước" }))),
    ...savedDocuments.filter(document => document.type === "IDENTITY_BACK").flatMap(document => document.mediaIds.map((mediaId, index) => ({ mediaId, label: index ? "CCCD mặt sau" : "CCCD mặt sau" }))),
  ];
  const supportingDocuments = savedDocuments.filter(document => document.type !== "IDENTITY_FRONT" && document.type !== "IDENTITY_BACK");

  return <>
    <View className="rounded-xl border border-card-border bg-surface p-3">
      <Text className="mb-3 font-vietnam text-label-md text-primary">{localizeContent("uiText.attachedDocuments", "GIẤY TỜ ĐÍNH KÈM")}</Text>
      {identityFiles.length ? <View className="mb-3 flex-row gap-2">
        {identityFiles.map((item, index) => <ApplicationDocumentFile key={`${item.mediaId}-${index}`} applicationId={applicationId}
          mediaId={item.mediaId} label={item.label} onPreview={setPreviewUri} />)}
      </View> : null}
      {supportingDocuments.map(document => <View key={document.type} className="mb-2 gap-2 rounded-lg border border-border bg-surface-soft p-3">
        <Text className="font-vietnam text-body-sm text-ink">{localizeContent(labels[document.type] || document.type)}</Text>
        {document.mediaIds.map((mediaId, index) => <ApplicationDocumentFile key={mediaId} applicationId={applicationId}
          mediaId={mediaId} label={`Tệp ${index + 1}`} onPreview={setPreviewUri} />)}
      </View>)}
      {!savedDocuments.length ? <Text className="font-vietnam text-body-sm text-muted">{localizeContent("uiText.noDocumentsYet", "Chưa có giấy tờ.")}</Text> : null}
    </View>
    <Modal visible={Boolean(previewUri)} transparent animationType="fade" onRequestClose={() => setPreviewUri(undefined)}>
      <View className="flex-1 items-center justify-center bg-black/90 p-4">
        <Pressable accessibilityRole="button" accessibilityLabel="Đóng ảnh" onPress={() => setPreviewUri(undefined)}
          className="absolute right-4 top-12 z-10 h-11 w-11 items-center justify-center rounded-full bg-surface">
          <X size={22} color="#17231b" />
        </Pressable>
        {previewUri ? <Image source={{ uri: previewUri }} resizeMode="contain" className="h-full w-full" /> : null}
      </View>
    </Modal>
  </>;
}
