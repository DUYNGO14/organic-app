import {
  getCameraPermissionsAsync,
  launchCameraAsync,
  launchImageLibraryAsync,
  requestCameraPermissionsAsync,
  type ImagePickerAsset,
  type ImagePickerOptions,
} from "expo-image-picker";

export type AccountImagePickResult =
  | { status: "selected"; asset: ImagePickerAsset }
  | { status: "canceled" }
  | { status: "permission-denied"; canAskAgain: boolean };

/** Avatar may be cropped; identity documents always keep their full frame. */
export async function pickAccountImage(
  kind: "avatar" | "document",
  source: "camera" | "library",
): Promise<AccountImagePickResult> {
  const options: ImagePickerOptions = {
    mediaTypes: ["images"],
    quality: 0.85,
    allowsEditing: kind === "avatar",
    ...(kind === "avatar" ? { aspect: [1, 1] as [number, number] } : {}),
  };

  if (source === "camera") {
    const current = await getCameraPermissionsAsync();
    if (!current.granted) {
      if (!current.canAskAgain) return { status: "permission-denied", canAskAgain: false };
      const requested = await requestCameraPermissionsAsync();
      if (!requested.granted) return { status: "permission-denied", canAskAgain: requested.canAskAgain };
    }
  }

  const result = source === "camera"
    ? await launchCameraAsync(options)
    : await launchImageLibraryAsync(options);
  if (result.canceled || !result.assets[0]) return { status: "canceled" };
  return { status: "selected", asset: result.assets[0] };
}
