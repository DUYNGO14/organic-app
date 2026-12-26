import { HeaderContext, type HeaderContextProps } from "@/components/layout/AppHeader/HeaderContext";

export type StackHeaderProps = HeaderContextProps;

export function StackHeader(props: StackHeaderProps) {
  return <HeaderContext {...props} />;
}
