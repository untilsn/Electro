import { IMAGES } from "@/constants/images";
import { getEndOfToday } from "@/utils/time";

import { PRODUCTS } from "./productConstant";

export interface DealOfTheDay {
  label: string;
  note: string;
  name: string;
  /** Giá gốc (VND) */
  price: number;
  /** Giá ưu đãi (VND) */
  salePrice: number;
  /** Ảnh nền bên phải; để trống sẽ dùng khung mặc định */
  image?: string | null;
  buttonText: string;
  url: string;
  /** Thời điểm kết thúc – template: hết ngày hôm nay, sau này lấy từ API */
  endsAt: Date;
}

/** TEMPLATE: dữ liệu mẫu, thay bằng dữ liệu thật khi đã chốt chức năng */
export const DEAL_OF_THE_DAY: DealOfTheDay = {
  label: "Ưu đãi trong ngày",
  note: "Số lượng có hạn",
  name: "Apple iPhone 16 128GB Chính hãng VN/A",
  price: 22990000,
  salePrice: 19990000,
  image: IMAGES.products.demo[0],
  buttonText: "Mua ngay",
  url: "/shop?brand=apple",
  endsAt: getEndOfToday(),
};

/** Hai sản phẩm đặt cạnh thẻ deal (lấy theo id từ danh sách mẫu) */
const OUTLET_PRODUCT_IDS = [8, 10];
export const OUTLET_PRODUCTS = PRODUCTS.filter((product) =>
  OUTLET_PRODUCT_IDS.includes(Number(product.id)),
);
