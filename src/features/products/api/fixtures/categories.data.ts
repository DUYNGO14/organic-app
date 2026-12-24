import { Apple, Armchair, Baby, BookOpen, Carrot, Drumstick, Dumbbell, Egg, Flower2, Headphones, Leaf, Shirt, Sparkles, Sprout, Wheat, type LucideIcon } from "lucide-react-native";

export type ProductCategory = { id: string; label: string; count: number; Icon: LucideIcon };

export const marketplaceCategories: ProductCategory[] = [
  { id: "fashion", label: "Thời trang", count: 2, Icon: Shirt },
  { id: "electronics", label: "Điện tử", count: 2, Icon: Headphones },
  { id: "home", label: "Nhà cửa", count: 1, Icon: Armchair },
  { id: "beauty", label: "Làm đẹp", count: 1, Icon: Sparkles },
  { id: "sports", label: "Thể thao", count: 1, Icon: Dumbbell },
  { id: "family", label: "Mẹ & bé", count: 0, Icon: Baby },
  { id: "books", label: "Sách", count: 1, Icon: BookOpen },
  { id: "food", label: "Thực phẩm", count: 0, Icon: Apple },
];

export const productCategories: ProductCategory[] = [
  ...marketplaceCategories,
  { id: "greens", label: "Rau lá xanh", count: 24, Icon: Leaf },
  { id: "fruit", label: "Trái cây tươi", count: 18, Icon: Apple },
  { id: "roots", label: "Củ quả sạch", count: 15, Icon: Carrot },
  { id: "eggs", label: "Trứng & sữa", count: 8, Icon: Egg },
  { id: "mushrooms", label: "Nấm & mầm", count: 12, Icon: Sprout },
  { id: "grains", label: "Gạo ngũ cốc", count: 10, Icon: Wheat },
  { id: "nuts", label: "Hạt & Sữa hạt", count: 0, Icon: Wheat },
  { id: "herbs", label: "Gia vị mộc", count: 9, Icon: Flower2 },
  { id: "meat", label: "Thịt", count: 1, Icon: Drumstick },
];
