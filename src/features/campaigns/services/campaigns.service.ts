import { demoCampaigns } from "@/fixtures/promotions/campaigns.data";

// Replace this adapter with a commerce API; components do not depend on fixtures.
export async function loadCampaigns() {
  return demoCampaigns;
}
