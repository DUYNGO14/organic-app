import { type ReactNode } from "react";
import {
Text,
View
} from "react-native";

export type FieldFrameProps = {
  label?: string;
  required?: boolean;
  error?: string;
  helperText?: string;
  children: ReactNode;
  className?: string;
};

export function FieldFrame({ label, required, error, helperText, children, className = "" }: FieldFrameProps) {
  return (
    <View className={`gap-2 ${className}`}>
      {label ? (
        <Text maxFontSizeMultiplier={1.2} className="font-vietnam text-label-md text-ink">
          {label}
          {required ? <Text className="text-danger"> *</Text> : null}
        </Text>
      ) : null}
      {children}
      {error ? (
        <Text accessibilityRole="alert" className="font-vietnam text-body-sm text-danger">
          {error}
        </Text>
      ) : helperText ? (
        <Text className="font-vietnam text-body-sm text-muted">{helperText}</Text>
      ) : null}
    </View>
  );
}
