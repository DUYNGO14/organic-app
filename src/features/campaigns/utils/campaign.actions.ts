import { campaignIsActive } from "@/features/campaigns/utils/campaign-eligibility";
import { catalogProducts } from "@/fixtures/products/catalog.data";
import { demoCampaigns } from "@/fixtures/promotions/campaigns.data";
import { marketplaceShops } from "@/fixtures/shops/marketplace-shops.data";
import { type CampaignAction } from "@/types/campaign";
import { purchasableProduct } from "@/utils/products/purchasable-product";
import { findVoucherRule } from "@/utils/promotions/voucher-rules";
import { router } from "expo-router";
import Toast from "react-native-toast-message";

export function campaignActionValid(action: CampaignAction) {
  if(action.type === "product") return catalogProducts.some((product) => product.id === action.productId
    && purchasableProduct(product).skus?.some((sku) => sku.stock > 0));
  if(action.type === "shop") return marketplaceShops.some((shop) => shop.id === action.shopId);
  if(action.type === "voucher") {
    const voucher = findVoucherRule(action.voucherId);
    return Boolean(voucher && voucher.expiresAt > Date.now());
  }
  return demoCampaigns.some((campaign) => campaign.id === action.campaignId && campaignIsActive(campaign, Date.now()));
}

export function openCampaignAction(action: CampaignAction) {
  if(!campaignActionValid(action)) {
    Toast.show({ type: "info", text1: "Ưu đãi không còn khả dụng" });
    return;
  }
  if(action.type === "product") router.push({ pathname: "/product/[productId]", params: { productId: action.productId } });
  else if(action.type === "shop") router.push({ pathname: "/shop/[shopId]", params: { shopId: action.shopId } });
  else if(action.type === "voucher") router.push({ pathname: "/campaign-voucher/[voucherId]", params: { voucherId: action.voucherId } });
  else router.push({ pathname: "/campaign/[campaignId]", params: { campaignId: action.campaignId } });
}
