import type { Category } from "@/types/category";
import { exportFilename, exportTable, type ExportCell, type ExportFormat } from "@/utils/exportData";
import { formatDate } from "@/utils/format";

const HEADERS = [
  "STT",
  "Tên danh mục",
  "Slug",
  "Mô tả",
  "Thứ tự",
  "Trạng thái",
  "Số sản phẩm",
  "Số thuộc tính",
  "Số bộ lọc",
  "Ngày tạo",
  "Cập nhật lần cuối",
];

const toRow = (category: Category, index: number): ExportCell[] => [
  index + 1,
  category.name,
  category.slug,
  category.description ?? "",
  category.order,
  category.isActive ? "Đang hiển thị" : "Đang ẩn",
  category.productCount,
  category.attributes.length,
  category.attributes.filter((attribute) => attribute.filterable).length,
  formatDate(category.createdAt),
  formatDate(category.updatedAt),
];

export const exportCategories = (categories: Category[], format: ExportFormat, scope: string) =>
  exportTable({
    filename: exportFilename("danh-muc", scope),
    format,
    sheetName: "Danh mục",
    headers: HEADERS,
    rows: categories.map(toRow),
    json: categories.map((category) => ({
      name: category.name,
      slug: category.slug,
      description: category.description,
      order: category.order,
      isActive: category.isActive,
      productCount: category.productCount,
      attributes: category.attributes,
      createdAt: category.createdAt,
      updatedAt: category.updatedAt,
    })),
  });
