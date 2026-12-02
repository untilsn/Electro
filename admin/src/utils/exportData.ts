import { downloadBlob } from "@/utils/download";

export type ExportFormat = "csv" | "xlsx" | "json";

export type ExportCell = string | number | boolean | null;

interface ExportTableOptions {
  /** Tên file không kèm đuôi */
  filename: string;
  format: ExportFormat;
  sheetName: string;
  headers: string[];
  rows: ExportCell[][];
  /** Dữ liệu cho file JSON; bỏ trống thì dùng `rows` ghép với `headers` */
  json?: unknown;
}

const timestamp = () => {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}`;
};

export const exportFilename = (base: string, scope?: string) =>
  [base, scope, timestamp()].filter(Boolean).join("_");

const toText = (value: ExportCell) => {
  if (value === null) return "";
  if (typeof value === "boolean") return value ? "Có" : "Không";
  return value;
};

/**
 * Ô CSV: bọc nháy kép + escape; thêm dấu ' phía trước nếu ô bắt đầu bằng = + - @
 * để Excel không hiểu nhầm là công thức (CSV injection).
 */
const csvCell = (value: ExportCell) => {
  const raw = toText(value);
  let text = String(raw);
  if (typeof raw === "string" && /^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
};

const exportCsv = ({ headers, rows, filename }: ExportTableOptions) => {
  const lines = [headers.map(csvCell).join(","), ...rows.map((row) => row.map(csvCell).join(","))];
  // BOM để Excel mở file UTF-8 đúng tiếng Việt
  downloadBlob(
    new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" }),
    `${filename}.csv`,
  );
};

const exportJson = ({ headers, rows, json, filename }: ExportTableOptions) => {
  const data =
    json ??
    rows.map((row) => Object.fromEntries(headers.map((header, index) => [header, row[index]])));
  downloadBlob(
    new Blob([JSON.stringify(data, null, 2)], { type: "application/json;charset=utf-8" }),
    `${filename}.json`,
  );
};

const exportXlsx = async ({ headers, rows, sheetName, filename }: ExportTableOptions) => {
  // Tải thư viện khi cần để không làm nặng bundle của trang
  const mod = await import("exceljs");
  // exceljs là CommonJS: tùy bundler mà Workbook nằm ở `default` hoặc ở chính module
  const ExcelJS = mod.default ?? (mod as unknown as typeof mod.default);

  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet(sheetName, { views: [{ state: "frozen", ySplit: 1 }] });

  sheet.columns = headers.map((header, index) => {
    const longest = Math.max(
      header.length,
      ...rows.map((row) => String(toText(row[index])).length),
    );
    return { header, width: Math.min(Math.max(longest + 2, 8), 50) };
  });
  sheet.addRows(rows.map((row) => row.map(toText)));

  const headerRow = sheet.getRow(1);
  headerRow.height = 24;
  headerRow.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF6A5FF0" } };
    cell.alignment = { vertical: "middle", horizontal: "left" };
  });

  const buffer = await workbook.xlsx.writeBuffer();
  downloadBlob(
    new Blob([buffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    }),
    `${filename}.xlsx`,
  );
};

/** Xuất bảng dữ liệu ra file CSV (UTF-8 có BOM), Excel (.xlsx) hoặc JSON */
export const exportTable = async (options: ExportTableOptions) => {
  if (options.format === "csv") return exportCsv(options);
  if (options.format === "json") return exportJson(options);
  return exportXlsx(options);
};
