import { type ComponentType } from "react";
import {
type TextInputProps
} from "react-native";

export type BaseInputProps = Omit<TextInputProps, "className"> & {
  label?: string;
  required?: boolean;
  error?: string;
  helperText?: string;
  containerClassName?: string;
  inputClassName?: string;
};

export type SwappableInputProps = BaseInputProps & {
  inputComponent?: ComponentType<TextInputProps>;
};

export type InputControlProps = TextInputProps & {
  inputComponent?: ComponentType<TextInputProps>;
};

export type InputVariant = "default" | "inset";
