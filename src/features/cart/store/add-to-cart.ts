import { localizeContent } from "@/localization/content";
import { i18n } from "@/localization";
import { useCartStore } from "@/features/cart/store/cart.store";
import { requestSignIn } from "@/features/auth/store/member-access";
import type { PackageOption, Product } from "@/types/product";
import Toast from "react-native-toast-message";

export function addToCart(product: Product, pack?: PackageOption, quantity = 1, onAdded?: () => void) {
  requestSignIn(() => {
    if (!useCartStore.getState().addProduct(product, pack, quantity)) {
      Toast.show({ type: "error", text1: "Không thể thêm vào giỏ", text2: "Số lượng đã vượt tồn kho hoặc quy cách không còn khả dụng." });
      return;
    }
    onAdded?.();

    Toast.show({
      type: "success",
      text1: i18n.t("cart.addedToCart"),
      text2: `${quantity} × ${localizeContent(product.name)}${pack ? ` · ${localizeContent(pack.label)}` : ""}`,
    });
  });
}
