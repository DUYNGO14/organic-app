import { useMutation } from "@tanstack/react-query";
import type { LinkSellerMedia } from "../../seller-registration/schemas/seller-registration-media.schema";
import { sellerMeApi } from "../api/seller-me.api";
import { sellerMeKeys } from "./seller-me.keys";

export function useSellerShopMediaAccess() {
  return useMutation({
    mutationKey: sellerMeKeys.mediaAccess(),
    mutationFn: sellerMeApi.checkMediaAccess,
  });
}

export function useLinkSellerShopMedia() {
  return useMutation({
    mutationKey: sellerMeKeys.mediaLink(),
    mutationFn: (body: LinkSellerMedia) => sellerMeApi.linkMedia(body),
  });
}
