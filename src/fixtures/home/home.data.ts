import { farmImageUrls } from "@/fixtures/images/farm-images";
import { eggsImage,riceImage,tomatoesImage } from "@/fixtures/products/featured-products.data";
import { type LucideIcon,Apple,Carrot,Drumstick,Egg,Leaf,Sprout,Wheat } from "lucide-react-native";
export type HomeCategory = {
  id: string;
  title: string;
  subtitle: string;
  Icon: LucideIcon;
  image: string | number;
};

export const homeCategories: HomeCategory[] = [
  {
    id: "greens",
    title: "Rau lá xanh",
    subtitle: "Cải Kale, xà lách",
    Icon: Leaf,
    image: farmImageUrls.kale,
  },
  {
    id: "fruit",
    title: "Trái cây sạch",
    subtitle: "Bơ sáp, cam ngọt",
    Icon: Apple,
    image: farmImageUrls.strawberries,
  },
  {
    id: "roots",
    title: "Củ quả tươi",
    subtitle: "Cà chua, cà rốt",
    Icon: Carrot,
    image: tomatoesImage,
  },
  {
    id: "eggs",
    title: "Trứng & sữa",
    subtitle: "Gà ta, sữa hạt",
    Icon: Egg,
    image: eggsImage,
  },
  {
    id: "meat",
    title: "Thịt",
    subtitle: "Gà Thiên Thảo",
    Icon: Drumstick,
    image: farmImageUrls.freeRangeChickens,
  },
  {
    id: "grains",
    title: "Gạo hữu cơ",
    subtitle: "ST25 lúa tôm",
    Icon: Wheat,
    image: riceImage,
  },
  {
    id: "farms",
    title: "Nông trại",
    subtitle: "Nhật ký vườn",
    Icon: Sprout,
    image: farmImageUrls.greenhouse,
  },
];

const dealDurationSeconds = 2 * 60 * 60 + 45 * 60 + 18;

export const dealEndsAt = Date.now() + dealDurationSeconds * 1_000;

export const farmStoryImage =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuC9dsDkQYGVSrsNYRLV1FibXi2AAwtlXwyljsUDZQGke6Tfqaf2bmM4i7Yx9HiiX-62MVn8sVVNuOMcLDodbXqIOqC77Ll7LdVUinAIbaLhBr7ZX6o9145OUtK1mQf9_lhRRj8Sl8ek20gzujr6YBxtUStY3foMb4c5h42P2q0ztA6Vo4fa9ZYdyp4H3e6MztsVpEOQss10XjKwuiykQ3aG5bl34N4CXUEcwkjMXGo";
