import { IMAGES } from "@/constants/images";
import type { HomeProductQuery } from "@/hooks/useHomeProducts";
import type { Product } from "@/types/product";

/** Cặp ảnh demo [ảnh chính, ảnh hover]; đảo thứ tự xen kẽ cho đỡ đơn điệu */
export const demoImages = (index: number): string[] => {
  const [first, second] = IMAGES.products.demo;
  return index % 2 === 0 ? [first, second] : [second, first];
};

/** Số sản phẩm mỗi tab ở khối "Xu hướng sản phẩm" */
export const PRODUCT_TABS_LIMIT = 12;

/** Mỗi tab là một truy vấn riêng tới GET /api/products (chỉ gọi khi người dùng mở tab đó) */
export const PRODUCT_TABS: { value: string; label: string; query: HomeProductQuery }[] = [
  { value: "featured", label: "Nổi bật", query: { sort: "featured", limit: PRODUCT_TABS_LIMIT } },
  {
    value: "sale",
    label: "Giảm giá",
    query: { sort: "discount", onSale: true, limit: PRODUCT_TABS_LIMIT },
  },
  {
    value: "top-rated",
    label: "Đánh giá cao",
    query: { sort: "rating", limit: PRODUCT_TABS_LIMIT },
  },
];

/** Dữ liệu mẫu, hiện chỉ còn dùng cho khối "Ưu đãi & Xả kho" (dealConstant) */
export const PRODUCTS: Product[] = [
  {
    id: 1,
    image: demoImages(0)[0],
    name: "iPhone 16 Pro Max 256GB",
    slug: "iphone-16-pro-max-256gb",
    category: "Điện thoại, Apple",
    price: 34990000,
    salePrice: 31990000,
    rating: 4.9,
    reviewCount: 128,
    featured: true,
    label: "Hot",
  },
  {
    id: 2,
    image: demoImages(1)[0],
    name: "Samsung Galaxy S25 Ultra 12GB/256GB",
    slug: "samsung-galaxy-s25-ultra",
    category: "Điện thoại, Samsung",
    price: 33990000,
    salePrice: 28990000,
    rating: 4.8,
    reviewCount: 96,
    featured: true,
    label: "Hot",
  },
  {
    id: 3,
    image: demoImages(2)[0],
    name: "iPhone 15 128GB",
    slug: "iphone-15-128gb",
    category: "Điện thoại, Apple",
    price: 22990000,
    salePrice: 19990000,
    rating: 4.7,
    reviewCount: 210,
    featured: true,
  },
  {
    id: 4,
    image: demoImages(3)[0],
    name: "Xiaomi 14T Pro 12GB/512GB",
    slug: "xiaomi-14t-pro",
    category: "Điện thoại, Xiaomi",
    price: 16990000,
    salePrice: 13990000,
    rating: 4.6,
    reviewCount: 54,
    featured: true,
    label: "Mới",
  },
  {
    id: 5,
    image: demoImages(4)[0],
    name: "Google Pixel 9 Pro XL 16GB/256GB",
    slug: "google-pixel-9-pro-xl",
    category: "Điện thoại, Google",
    price: 24990000,
    rating: 4.5,
    reviewCount: 31,
    featured: true,
    label: "Mới",
  },
  {
    id: 6,
    image: demoImages(5)[0],
    name: "OPPO Find X8 Pro",
    slug: "oppo-find-x8-pro",
    category: "Điện thoại, OPPO",
    price: 29990000,
    rating: 4.4,
    reviewCount: 18,
    featured: true,
  },
  {
    id: 7,
    image: demoImages(6)[0],
    name: "Samsung Galaxy Z Flip6 5G 12GB/256GB Chính hãng - Bảo hành 12 tháng - Tặng kèm ốp lưng",
    slug: "samsung-galaxy-z-flip6",
    category: "Điện thoại gập, Samsung",
    price: 25990000,
    salePrice: 21990000,
    rating: 4.6,
    reviewCount: 72,
    featured: true,
  },
  {
    id: 8,
    image: demoImages(7)[0],
    name: "iPhone 13 128GB",
    slug: "iphone-13-128gb",
    category: "Điện thoại, Apple",
    price: 13990000,
    salePrice: 11490000,
    rating: 4.8,
    reviewCount: 540,
  },
  {
    id: 9,
    image: demoImages(8)[0],
    name: "Realme C67",
    slug: "realme-c67",
    category: "Điện thoại, Realme",
    price: 4990000,
    salePrice: 4290000,
    rating: 3.9,
    reviewCount: 12,
  },
  {
    id: 10,
    image: demoImages(9)[0],
    name: "Xiaomi Redmi Note 13 Pro+ 5G",
    slug: "xiaomi-redmi-note-13-pro-plus",
    category: "Điện thoại, Xiaomi",
    price: 9990000,
    salePrice: 8490000,
    rating: 4.7,
    reviewCount: 305,
  },
  {
    id: 11,
    image: demoImages(10)[0],
    name: "iPhone 16e 128GB",
    slug: "iphone-16e-128gb",
    category: "Điện thoại, Apple",
    price: 16990000,
    rating: 4.5,
    reviewCount: 44,
  },
  {
    id: 12,
    image: demoImages(11)[0],
    name: "Samsung Galaxy A56 5G",
    slug: "samsung-galaxy-a56-5g",
    category: "Điện thoại, Samsung",
    price: 11990000,
    salePrice: 10490000,
    rating: 4.3,
    reviewCount: 87,
  },
];
