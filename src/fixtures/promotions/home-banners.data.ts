
export type HomeBanner = {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
  image: string | number;
  actionLabel: string;
};

export const christmasBanner = require("@/assets/images/banner/banner-mery.png");

export const newYearBanner = require("@/assets/images/banner/banner-mery2.png");

export const tetBanner = require("@/assets/images/banner/banner-tet.png");

export const homeBanners: HomeBanner[] = [
  {
    id: "christmas",
    eyebrow: "Giáng sinh an lành",
    title: "Sống xanh Organic",
    description: "Thực phẩm hữu cơ cho mùa lễ hội ấm áp.",
    image: christmasBanner,
    actionLabel: "Khám phá sản phẩm",
  },
  {
    id: "new-year-2027",
    eyebrow: "Chào năm mới 2027",
    title: "Sống xanh Organic",
    description: "Thực phẩm hữu cơ cho năm mới an lành.",
    image: newYearBanner,
    actionLabel: "Khám phá sản phẩm",
  },
  {
    id: "tet",
    eyebrow: "Đón Tết xanh",
    title: "Trọn vị Organic",
    description: "Thực phẩm xanh cho mâm cơm sum vầy.",
    image: tetBanner,
    actionLabel: "Khám phá sản phẩm",
  },
];
