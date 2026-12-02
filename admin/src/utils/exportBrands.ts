import type { Brand } from "@/types/brand";
import { exportFilename, exportTable, type ExportCell, type ExportFormat } from "@/utils/exportData";
import { formatDate } from "@/utils/format";

const HEADERS = [
  "STT",
  "Tên thương hiệu",
  "Slug",
  "Mô tả",
  "Logo",
  "Trạng thái",
  "Số sản phẩm",
  "Ngày tạo",
  "Cập nhật lần cuối",
];

const toRow = (brand: Brand, index: number): ExportCell[] => [
  index + 1,
  brand.name,
  brand.slug,
  brand.description ?? "",
  brand.logo ?? "",
  brand.isActive ? "Đang hiển thị" : "Đang ẩn",
  brand.productCount,
  formatDate(brand.createdAt),
  formatDate(brand.updatedAt),
];

export const exportBrands = (brands: Brand[], format: ExportFormat, scope: string) =>
  exportTable({
    filename: exportFilename("thuong-hieu", scope),
    format,
    sheetName: "Thương hiệu",
    headers: HEADERS,
    rows: brands.map(toRow),
    json: brands.map((brand) => ({
      name: brand.name,
      slug: brand.slug,
      description: brand.description,
      logo: brand.logo,
      isActive: brand.isActive,
      productCount: brand.productCount,
      createdAt: brand.createdAt,
      updatedAt: brand.updatedAt,
    })),
  });
