import { useCampaignPlayback } from "@/features/campaigns/hooks/use-campaign-playback";
import { openCampaignAction } from "@/features/campaigns/utils/campaign.actions";
import { MiniCampaignPopup, WelcomeVoucherModal } from "@/features/home";
import { useTranslation } from "react-i18next";

export function CampaignPlacement() {
  const { i18n } = useTranslation();
  const { slot, imageLoaded, imageFailed, close } = useCampaignPlayback();
  if(!slot) return null;
  const { campaign, placement } = slot;
  const open = () => { close("click"); openCampaignAction(campaign.action); };
  if(placement === "mini") return (
    <MiniCampaignPopup key={`${campaign.id}:mini`} image={campaign.artwork.mini!.source}
      label={campaign.title} onCampaignPress={open} onClose={() => close("dismiss")}
      onImageLoad={imageLoaded} onImageError={imageFailed} />
  );
  const artwork = campaign.artwork[i18n.resolvedLanguage === "en" ? "en" : "vi"] ?? campaign.artwork.vi;
  return <WelcomeVoucherModal key={`${campaign.id}:modal`} visible artwork={artwork}
    label={campaign.title} onClose={() => close("dismiss")} onUse={open}
    onImageLoad={imageLoaded} onImageError={imageFailed} />;
}
