import { mergeInputClasses } from "@/components/forms/Input/input-classes";
import { InputControlProps } from "@/components/forms/Input/input.types";
import { useAppColors } from "@/hooks/use-app-colors";
import {
TextInput
} from "react-native";
export function InputControl({ inputComponent: Control = TextInput, className, ...props }: InputControlProps) {
  const colors = useAppColors();
  return (
    <Control
      maxFontSizeMultiplier={1.2}
      placeholderTextColor={colors.muted}
      className={mergeInputClasses("font-vietnam text-body-md text-ink", className)}
      {...props}
    />
  );
}
