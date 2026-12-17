import { useCameraPermissions } from "expo-camera";
import { useCallback, useEffect, useRef, useState } from "react";
import { AppState, Linking } from "react-native";

type UseCameraAccessOptions = {
  enabled?: boolean;
  onBackground?: () => void;
};

/** Permission and app lifecycle for screens that render expo-camera's CameraView. */
export function useCameraAccess({ enabled = true, onBackground }: UseCameraAccessOptions = {}) {
  const [permission, requestPermission, getPermission] = useCameraPermissions();
  const [appState, setAppState] = useState(AppState.currentState);
  const [requesting, setRequesting] = useState(false);
  const [permissionError, setPermissionError] = useState(false);
  const requestInFlight = useRef(false);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      setAppState(state);
      if (state === "background") onBackground?.();
    });
    return () => subscription.remove();
  }, [onBackground]);

  useEffect(() => {
    if (!enabled || (appState !== "active" && appState !== null)) return;
    void getPermission()
      .then(() => setPermissionError(false))
      .catch(() => setPermissionError(true));
  }, [appState, enabled, getPermission]);

  const requestAccess = useCallback(async () => {
    if (requestInFlight.current) return;
    requestInFlight.current = true;
    setRequesting(true);
    setPermissionError(false);
    try {
      if (permission?.canAskAgain === false) await Linking.openSettings();
      else await requestPermission();
    } catch {
      setPermissionError(true);
    } finally {
      requestInFlight.current = false;
      setRequesting(false);
    }
  }, [permission, requestPermission]);

  return { permission, appState, requesting, permissionError, requestAccess };
}
