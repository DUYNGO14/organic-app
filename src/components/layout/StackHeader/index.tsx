import { HeaderContext, type HeaderContextProps } from "../AppHeader/HeaderContext";

export type StackHeaderProps = HeaderContextProps;

export function StackHeader(props: StackHeaderProps) {
  return <HeaderContext {...props} />;
}
