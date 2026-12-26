import { farmImageUrls } from "@/fixtures/images/farm-images";
import { type ProductDetailSpec } from "@/fixtures/products/product-detail.types";
const thienThaoChickenImage = farmImageUrls.freeRangeChickens;
export const chickenDetailSpec: Omit<ProductDetailSpec, "gallery"> & { gallery?: (string | number)[] } = {
  packages: [
    // Sample prices for mock product data; replace with ADIGO's live prices before release.
    {
      label: "Nguyên con",
      price: 390_000,
      oldPrice: 450_000,
      note: "Gà làm sạch",
    },
    {
      label: "Nửa con",
      price: 210_000,
      oldPrice: 250_000,
      note: "Gà làm sạch",
    },
    {
      label: "Gà sống",
      price: 330_000,
      oldPrice: 380_000,
      note: "Nguyên con",
    },
  ],
  nutrition: [
    {
      value: "Protein",
      title: "Nguồn đạm",
      note: "Thịt gà là thực phẩm giàu protein.",
    },
    {
      value: "Thảo mộc",
      title: "Chế độ nuôi",
      note: "Nuôi thảo mộc 100% tự nhiên.",
    },
  ],
  highlight:
    "Gà Thiên Thảo nuôi thảo mộc tự nhiên, phù hợp chế biến nhiều món ăn trong bữa cơm gia đình.",
  farmName: "Gà Thiên Thảo · ADIGO",
  location: "Việt Nam",
  harvestTime: "Sản phẩm mới",
  gallery: [thienThaoChickenImage],
  farmImage: thienThaoChickenImage,
  farmLabel: "Trang trại gà Thiên Thảo",
  farmDescription:
    "Gà được nuôi bằng thảo mộc tự nhiên theo thông tin giới thiệu của sản phẩm.",
  servingIdeas: [
    "products.boiledChicken",
    "products.roastChicken",
    "products.braisedChicken",
  ],
};
