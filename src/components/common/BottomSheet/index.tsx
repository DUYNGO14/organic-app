import { SheetInputFocusContext } from "@/components/common/BottomSheet/sheet-input-focus";
import { AppSheetProps } from "@/components/common/BottomSheet/sheet.types";
import { SheetBackground } from "@/components/common/BottomSheet/SheetBackground";
import { SheetHeader } from "@/components/common/BottomSheet/SheetHeader";
import { SheetWindow } from "@/components/common/BottomSheet/SheetWindow";
import { useBottomSheetBackHandler } from "@/components/common/BottomSheet/use-bottom-sheet-back-handler";
import { useAppColors } from "@/hooks/use-app-colors";
import BottomSheet,{
BottomSheetBackdrop,
BottomSheetModal,
BottomSheetView,
type BottomSheetBackdropProps,
type BottomSheetProps
} from "@gorhom/bottom-sheet";
import { useIsFocused } from "expo-router";
import {
useCallback,
useEffect,
useImperativeHandle,
useRef
} from "react";
import {
Keyboard,
Platform,
Pressable,
StyleSheet,
View
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
const inlineSnapPoints = ["90%"];

export function AppSheet({
  ref,
  mode = "modal",
  snapPoints,
  enableContentPanningGesture,
  keyboardBehavior,
  fullWindowOnIOS,
  stackBehavior,
  backdropLabel,
  backdropStyle,
  backdropOpacity,
  hideHandle,
  contentStyle,
  header,
  onBack,
  onDismiss,
  children,
}: AppSheetProps) {
  const modal = useRef<BottomSheetModal>(null);
  const inline = useRef<BottomSheet>(null);
  const closing = useRef(false);
  const dismissed = useRef(false);
  const focusedInput = useRef<string | null>(null);
  const keyboardAtTouchStart = useRef(false);
  const isFocused = useIsFocused();
  const colors = useAppColors();
  const { top } = useSafeAreaInsets();
  const sheetSnapPoints = snapPoints ?? (mode === "inline" ? inlineSnapPoints : undefined);

  const trackInputFocus = useCallback((id: string, focused: boolean) => {
    if(focused) focusedInput.current = id;
    else if(focusedInput.current === id) focusedInput.current = null;
  }, []);

  const keyboardIsActive = useCallback(
    () => focusedInput.current !== null || Keyboard.isVisible(),
    [],
  );

  const dismiss = useCallback(() => {
    if(closing.current || dismissed.current) return;
    closing.current = true;
    Keyboard.dismiss();
    if(mode === "inline") inline.current?.forceClose();
    else modal.current?.dismiss();
  }, [mode]);

  useImperativeHandle(ref, () => ({ dismiss }), [dismiss]);

  const finishDismiss = useCallback(() => {
    if(dismissed.current) return;
    dismissed.current = true;
    onDismiss();
  }, [onDismiss]);

  useBottomSheetBackHandler(() => {
    if(closing.current || dismissed.current) return;
    if(keyboardIsActive()) Keyboard.dismiss();
    else if(onBack) onBack();
    else dismiss();
  }, isFocused);

  useEffect(() => {
    if(mode === "modal") modal.current?.present();
    const keyboardHide = Keyboard.addListener("keyboardDidHide", () => {
      // Android can hide the keyboard without blurring the native input.
      focusedInput.current = null;
    });
    return () => keyboardHide.remove();
  }, [mode]);

  const startBackdropTap = useCallback(() => {
    // Tapping outside the input can blur it before the press is released.
    keyboardAtTouchStart.current = keyboardIsActive();
  }, [keyboardIsActive]);

  const finishBackdropTap = useCallback(() => {
    const hideKeyboard = keyboardAtTouchStart.current || keyboardIsActive();
    keyboardAtTouchStart.current = false;
    if(hideKeyboard) Keyboard.dismiss();
    else dismiss();
  }, [dismiss, keyboardIsActive]);

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        style={[props.style, backdropStyle]}
        opacity={backdropOpacity}
        accessible={false}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        pressBehavior="none"
      >
        <Pressable
          accessible={Boolean(backdropLabel)}
          accessibilityLabel={backdropLabel}
          accessibilityRole={backdropLabel ? "button" : undefined}
          style={StyleSheet.absoluteFill}
          onPressIn={startBackdropTap}
          onPress={finishBackdropTap}
        />
      </BottomSheetBackdrop>
    ),
    [backdropLabel, backdropOpacity, backdropStyle, finishBackdropTap, startBackdropTap],
  );

  const options = {
    snapPoints: sheetSnapPoints,
    topInset: top,
    enableDynamicSizing: !sheetSnapPoints,
    enableContentPanningGesture,
    enablePanDownToClose: !hideHandle,
    enableBlurKeyboardOnGesture: true,
    keyboardBehavior: keyboardBehavior ?? (mode === "inline" || Platform.OS === "android" ? "fillParent" : "interactive"),
    keyboardBlurBehavior: "restore",
    android_keyboardInputMode: "adjustResize",
    backdropComponent: renderBackdrop,
    backgroundComponent: SheetBackground,
    handleComponent: hideHandle ? null : undefined,
    handleIndicatorStyle: { backgroundColor: colors.muted },
  } satisfies Omit<BottomSheetProps, "children">;

  const accessibility = { accessibilityViewIsModal: true, onAccessibilityEscape: dismiss };
  const body = (
    <>
      {header ? <SheetHeader {...header} onBack={onBack} onDismiss={dismiss} /> : null}
      {children}
    </>
  );
  const content = (
    <SheetInputFocusContext.Provider value={trackInputFocus}>
      {sheetSnapPoints ? (
        <View {...accessibility} className="flex-1" style={contentStyle}>
          {body}
        </View>
      ) : (
        <BottomSheetView {...accessibility} style={contentStyle}>
          {body}
        </BottomSheetView>
      )}
    </SheetInputFocusContext.Provider>
  );

  return mode === "inline" ? (
    <BottomSheet {...options} ref={inline} onClose={finishDismiss}>
      {content}
    </BottomSheet>
  ) : (
    <BottomSheetModal
      {...options}
      ref={modal}
      stackBehavior={stackBehavior}
      containerComponent={fullWindowOnIOS && Platform.OS === "ios" ? SheetWindow : undefined}
      onDismiss={finishDismiss}
    >
      {content}
    </BottomSheetModal>
  );
}
export type { AppSheetHandle } from "@/components/common/BottomSheet/sheet.types";
export { SheetFooter } from "@/components/common/BottomSheet/SheetFooter";
export { SheetHeader } from "@/components/common/BottomSheet/SheetHeader";
