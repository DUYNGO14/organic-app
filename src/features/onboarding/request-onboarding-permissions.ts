import { Platform } from "react-native";

type PermissionState = {
  status: string;
  canAskAgain: boolean;
};

async function requestIfUndetermined(
  getPermission: () => Promise<PermissionState>,
  requestPermission: () => Promise<PermissionState>,
) {
  const permission = await getPermission();
  if (permission.status === "undetermined" && permission.canAskAgain) {
    await requestPermission();
  }
}

export async function requestOnboardingPermissions(channelName: string) {
  if (Platform.OS !== "ios" && Platform.OS !== "android") return;

  const steps = [
    async () => {
      const location = await import("expo-location");
      await requestIfUndetermined(
        location.getForegroundPermissionsAsync,
        location.requestForegroundPermissionsAsync,
      );
    },
    async () => {
      const { Camera } = await import("expo-camera");
      await requestIfUndetermined(
        Camera.getCameraPermissionsAsync,
        Camera.requestCameraPermissionsAsync,
      );
    },
    async () => {
      const notifications = await import("expo-notifications");
      if (Platform.OS === "android") {
        await notifications.setNotificationChannelAsync("default", {
          name: channelName,
          importance: notifications.AndroidImportance.DEFAULT,
        });
      }
      const permission = await notifications.getPermissionsAsync();
      // Android can report denied before the first notification prompt.
      if (
        permission.canAskAgain &&
        (permission.status === "undetermined" ||
          (Platform.OS === "android" && !permission.granted))
      ) {
        await notifications.requestPermissionsAsync();
      }
    },
  ];

  for (const request of steps) {
    try {
      await request();
    } catch {
      // Permissions are optional. A native error must not block onboarding.
    }
  }
}
