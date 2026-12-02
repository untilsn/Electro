import type { Product } from "@/types/product";
import { exportFilename, exportTable, type ExportCell, type ExportFormat } from "@/utils/exportData";
import { formatDate } from "@/utils/format";
import { refName } from "@/utils/product";

const HEADERS = [
  "Mã",
  "Tên sản phẩm",
  "Slug",
  "Danh mục",
  "Thương hiệu",
  "Giá thấp nhất",
  "Giá cao nhất",
  "Giảm giá cao nhất (%)",
  "Tồn kho",
  "Đánh giá TB",
  "Số đánh giá",
  "Hiển thị",
  "Nổi bật",
  "Ngày tạo",
  "Cập nhật",
];

const toRow = (product: Product): ExportCell[] => [
  product.id,
  product.name,
  product.slug,
  refName(product.category),
  refName(product.brand),
  product.minPrice,
  product.maxPrice,
  product.bestDiscountPercent,
  product.totalStock,
  product.ratingAverage,
  product.ratingCount,
  product.isActive,
  product.isHot,
  formatDate(product.createdAt),
  formatDate(product.updatedAt),
];

export const exportProducts = (products: Product[], format: ExportFormat, scope: string) =>
  exportTable({
    filename: exportFilename("san-pham", scope),
    format,
    sheetName: "Sản phẩm",
    headers: HEADERS,
    rows: products.map(toRow),
  });
