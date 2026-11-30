export type Coordinates = {
  latitude: number;
  longitude: number;
};

export type Store = {
  id: string;
  name: string;
  address: string;
  hours: string;
  phone?: string;
  coordinates: Coordinates;
};

export const demoStores: readonly Store[] = [
  {
    id: "ben-nghe",
    name: "ADIGO Bến Nghé",
    address: "Khu vực Nguyễn Huệ, Bến Nghé, TP. Hồ Chí Minh",
    hours: "07:00–21:00",
    coordinates: { latitude: 10.7739, longitude: 106.7044 },
  },
  {
    id: "thao-dien",
    name: "ADIGO Thảo Điền",
    address: "Khu vực Xuân Thủy, Thảo Điền, TP. Hồ Chí Minh",
    hours: "08:00–21:00",
    coordinates: { latitude: 10.8031, longitude: 106.7331 },
  },
  {
    id: "tan-phong",
    name: "ADIGO Tân Phong",
    address: "Khu vực Nguyễn Đức Cảnh, Tân Phong, TP. Hồ Chí Minh",
    hours: "07:00–22:00",
    coordinates: { latitude: 10.7298, longitude: 106.7095 },
  },
];
