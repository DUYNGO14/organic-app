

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
