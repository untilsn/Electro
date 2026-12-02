import { IMAGES } from "./images";

export interface Brand {
  id: number;
  name: string;
  slug: string;
  logo: string;
}

/** TEMPLATE: 5 thương hiệu mẫu – sau này thay bằng dữ liệu từ API (/brands) */
export const BRANDS: Brand[] = [
  { id: 1, name: "Le Barrel", slug: "le-barrel", logo: IMAGES.brands[0] },
  { id: 2, name: "Something", slug: "something", logo: IMAGES.brands[1] },
  { id: 3, name: "Costa Brava", slug: "costa-brava", logo: IMAGES.brands[2] },
  { id: 4, name: "Oceanic", slug: "oceanic", logo: IMAGES.brands[3] },
  { id: 5, name: "Fountain", slug: "fountain", logo: IMAGES.brands[4] },
];
