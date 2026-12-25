import { createContext, useContext, useState, type ComponentRef, type PropsWithChildren, type RefObject } from "react";
import { View } from "react-native";

type TargetRef = RefObject<ComponentRef<typeof View> | null>;

const AndroidTabBlurContext = createContext<{
  target: TargetRef | null;
  setTarget: (target: TargetRef | null) => void;
} | null>(null);

export function AndroidTabBlurProvider({ children }: PropsWithChildren) {
  const [target, setTarget] = useState<TargetRef | null>(null);
  return (
    <AndroidTabBlurContext.Provider value={{ target, setTarget }}>
      {children}
    </AndroidTabBlurContext.Provider>
  );
}

export function useAndroidTabBlur() {
  return useContext(AndroidTabBlurContext);
}
