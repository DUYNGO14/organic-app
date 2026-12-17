import { useTranslation } from "react-i18next";
import { PermissionPanel, PrimaryBtn } from "@/components/common";
import { StackHeader } from "@/components/layout";
import { useAppColors } from "@/hooks/use-app-colors";
import { useCameraAccess } from "@/hooks/use-camera-access";
import { CameraView } from "expo-camera";
import { Image } from "expo-image";
import { Camera } from "lucide-react-native";
import { useCallback, useRef, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export function ReviewPhotoCamera({
  onClose,
  onAttach,
}: {
  onClose: () => void;
  onAttach: (uri: string) => void;
}) {
  const { t } = useTranslation();
  const colors = useAppColors();
  const camera = useRef<CameraView>(null);
  const capturing = useRef(false);
  const [ready, setReady] = useState(false);
  const onBackground = useCallback(() => setReady(false), []);
  const { permission, appState, requesting, permissionError, requestAccess } = useCameraAccess({ onBackground });
  const [takingPhoto, setTakingPhoto] = useState(false);
  const [cameraError, setCameraError] = useState(false);
  const [message, setMessage] = useState("");
  const [photoUri, setPhotoUri] = useState<string | null>(null);

  async function takePhoto() {
    const activeCamera = camera.current;
    if (!activeCamera || !ready || capturing.current) return;
    capturing.current = true;
    setTakingPhoto(true);
    setMessage("");
    try {
      const photo = await activeCamera.takePictureAsync({ quality: 0.7 });
      if (camera.current !== activeCamera) return;
      if (!photo?.uri) throw new Error("Camera returned no photo");
      setPhotoUri(photo.uri);
      setReady(false);
    } catch {
      if (camera.current === activeCamera) setMessage(t("orders.couldNotTakeThePhotoPlease"));
    } finally {
      capturing.current = false;
      setTakingPhoto(false);
    }
  }

  return (
    <Modal visible animationType="slide" hardwareAccelerated onRequestClose={onClose}>
      <SafeAreaView className="flex-1 bg-canvas">
        <StackHeader title={photoUri ? t("orders.previewPhoto") : t("orders.takeAProductPhoto")} onBack={onClose} />
        {!permission ? (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator accessibilityLabel={t("orders.checkingCameraPermissions")} color={colors.primary} />
          </View>
        ) : !permission.granted || cameraError ? (
          <PermissionPanel
            icon={Camera}
            title={t(cameraError ? "orders.couldNotOpenTheCamera" : "permissions.reviewCameraTitle")}
            description={cameraError ? undefined : t(
              permission.canAskAgain ? "permissions.reviewCameraDescription" : "permissions.cameraSettingsDescription",
            )}
            actionLabel={t(cameraError ? "cart.tryAgain" : permission.canAskAgain ? "orders.allowCameraAccess" : "cart.openAppSettings")}
            cancelLabel={t("permissions.notNow")}
            error={permissionError ? t("orders.couldNotGrantCameraAccessPlease") : message}
            loading={requesting}
            onAction={cameraError ? () => setCameraError(false) : () => void requestAccess()}
            onCancel={onClose}
          />
        ) : (
          <View className="flex-1 gap-4 p-4">
            <View className="flex-1 overflow-hidden rounded-lg bg-surface-container">
              {photoUri ? (
                <Image accessibilityLabel={t("orders.capturedProductPhoto")} contentFit="contain" source={photoUri} style={StyleSheet.absoluteFill} />
              ) : appState !== "background" ? (
                <CameraView
                  ref={camera}
                  facing="back"
                  mode="picture"
                  style={StyleSheet.absoluteFill}
                  onCameraReady={() => setReady(true)}
                  onMountError={() => {
                    setReady(false);
                    setCameraError(true);
                  }}
                />
              ) : null}
            </View>
            {message ? <Text accessibilityRole="alert" className="font-vietnam text-body-sm text-danger">{message}</Text> : null}
            {photoUri ? (
              <View className="flex-row gap-2">
                <PrimaryBtn className="flex-1" variant="secondary" title={t("orders.retake")} onPress={() => setPhotoUri(null)} />
                <PrimaryBtn className="flex-1" title={t("orders.usePhoto")} onPress={() => onAttach(photoUri)} />
              </View>
            ) : (
              <PrimaryBtn fullWidth disabled={!ready} loading={takingPhoto} title={t("orders.takeAPhoto")} onPress={() => void takePhoto()} />
            )}
          </View>
        )}
      </SafeAreaView>
    </Modal>
  );
}
