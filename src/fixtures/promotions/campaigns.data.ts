import { type Campaign } from "@/types/campaign";
import { promotionDemoEpoch } from "@/utils/promotions/demo-promotion-clock";

const day = 86_400_000;
const year = new Date(promotionDemoEpoch + 7 * 3_600_000).getUTCFullYear();
const common = { enabled: true, startsAt: promotionDemoEpoch - day, endsAt: promotionDemoEpoch + 30 * day };

export const demoCampaigns: readonly Campaign[] = [
  {
    ...common, id: "chicken-launch", title: "Gà thảo dược Thiên Thảo",
    description: "Khám phá sản phẩm và nhận ưu đãi mẫu dành cho khách mới của Thiên Thảo.",
    priority: 100, audience: "all", shopId: "thien-thao", placements: ["modal", "mini"],
    artwork: {
      vi: {
        source: require("@/assets/images/popup/poup-chicken-vi.png"), aspectRatio: 864 / 1152,
        button: { top: 79, height: 9, left: 14, width: 72 }
      },
      en: {
        source: require("@/assets/images/popup/poup-chicken-en.png"), aspectRatio: 756 / 1344,
        button: { top: 69, height: 7, left: 14, width: 72 }
      },
      mini: { source: require("@/assets/images/popup/popup1.png"), aspectRatio: 1 },
    }, action: { type: "product", productId: "thien-thao-chicken" },
    productIds: ["thien-thao-chicken", "eggs"], voucherIds: ["chicken-35"]
  },
  {
    ...common, id: "christmas-voucher", title: "Ưu đãi Giáng sinh ADIGO",
    description: "Ưu đãi mẫu từ ADIGO và các gian hàng. Xem điều kiện trước khi nhận và sử dụng mã.",
    startsAt: Date.parse(`${year}-12-01T00:00:00+07:00`), endsAt: Date.parse(`${year + 1}-01-01T00:00:00+07:00`),
    priority: 80, audience: "all", placements: ["mini"],
    artwork: { mini: { source: require("@/assets/images/popup/popup2.png"), aspectRatio: 1 } },
    action: { type: "campaign", campaignId: "christmas-voucher" },
    productIds: ["kale", "strawberries", "eggs"], voucherIds: ["organic-welcome", "cold-freeship", "dalat-10"]
  },
  {
    ...common, id: "tet-promotion", title: "Ưu đãi Tết ADIGO", description: "Chương trình mẫu chưa mở.",
    startsAt: promotionDemoEpoch + 40 * day, endsAt: promotionDemoEpoch + 50 * day,
    priority: 60, audience: "all", placements: ["mini"],
    artwork: { mini: { source: require("@/assets/images/popup/popup3.png"), aspectRatio: 1 } },
    action: { type: "campaign", campaignId: "tet-promotion" }, productIds: ["rice"], voucherIds: []
  },
  {
    ...common, id: "ended-demo", title: "Chiến dịch đã kết thúc", description: "Dữ liệu kiểm tra hết hạn.",
    endsAt: promotionDemoEpoch - 1, priority: 10, audience: "all", placements: ["mini"], artwork: {},
    action: { type: "shop", shopId: "dalat" }, productIds: [], voucherIds: []
  },
  {
    ...common, id: "member-demo", title: "Ưu đãi thành viên", description: "Chiến dịch mẫu dành cho thành viên.",
    enabled: false, priority: 20, audience: "members", placements: ["mini"], artwork: {},
    action: { type: "voucher", voucherId: "rau-10" }, productIds: ["kale"], voucherIds: ["rau-10"]
  },
];
