import { localizeContent } from "@/localization/content";
import { i18n } from "@/localization";
import { useCartStore } from "@/features/cart/store/cart.store";
import { requestSignIn } from "@/features/auth/store/member-access";
import { posthog } from "@/config/posthog";
import type { PackageOption, Product } from "@/types/product";
import Toast from "react-native-toast-message";

export function addToCart(product: Product, pack?: PackageOption, quantity = 1) {
  requestSignIn(() => {
    if (!useCartStore.getState().addProduct(product, pack, quantity)) return;

    posthog?.capture("product_added_to_cart", {
      product_id: product.id,
      quantity,
      price: pack?.price ?? product.price,
    });

    Toast.show({
      type: "success",
      text1: i18n.t("cart.addedToCart"),
      text2: `${quantity} × ${localizeContent(product.name)}${pack ? ` · ${localizeContent(pack.label)}` : ""}`,
    });
  });
}
