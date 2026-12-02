import { useState } from "react";
import {
  BracketsCurly,
  CaretDown,
  CircleNotch,
  DownloadSimple,
  FileCsv,
  FileXls,
  type Icon,
} from "@phosphor-icons/react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getErrorMessage } from "@/utils/error";
import type { ExportFormat } from "@/utils/exportData";

export type ExportScope = "page" | "selected" | "all";

const FORMATS: { format: ExportFormat; label: string; icon: Icon }[] = [
  { format: "xlsx", label: "Excel (.xlsx)", icon: FileXls },
  { format: "csv", label: "CSV (.csv)", icon: FileCsv },
  { format: "json", label: "JSON (.json)", icon: BracketsCurly },
];

interface ExportMenuProps {
  /** Đơn vị đếm: "danh mục", "sản phẩm"... */
  unit: string;
  /** Số dòng ở trang hiện tại */
  pageCount: number;
  /** Số dòng đang được chọn */
  selectedCount: number;
  /** Tổng số dòng khớp bộ lọc hiện tại */
  total: number;
  /** Tạo file; trả về số dòng đã xuất (0 = không có dữ liệu) */
  onExport: (scope: ExportScope, format: ExportFormat) => Promise<number>;
}

/** Menu "Xuất dữ liệu" dùng chung: chọn định dạng rồi chọn phạm vi (trang / đã chọn / tất cả) */
export default function ExportMenu({
  unit,
  pageCount,
  selectedCount,
  total,
  onExport,
}: ExportMenuProps) {
  const [busy, setBusy] = useState(false);

  const run = async (scope: ExportScope, format: ExportFormat) => {
    setBusy(true);
    try {
      const count = await onExport(scope, format);
      if (count === 0) toast.error("Không có dữ liệu để xuất");
      else toast.success(`Đã xuất ${count} ${unit}`);
    } catch (error) {
      toast.error(getErrorMessage(error, "Không thể xuất dữ liệu"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" disabled={busy || total === 0}>
          {busy ? <CircleNotch className="animate-spin" /> : <DownloadSimple />}
          Xuất dữ liệu
          <CaretDown className="size-3.5" />
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent className="w-72">
        {FORMATS.map(({ format, label, icon: FormatIcon }, index) => (
          <div key={format}>
            {index > 0 && <DropdownMenuSeparator />}
            <DropdownMenuLabel>{label}</DropdownMenuLabel>
            <DropdownMenuItem onSelect={() => void run("page", format)}>
              <FormatIcon />
              Trang hiện tại ({pageCount})
            </DropdownMenuItem>
            <DropdownMenuItem
              disabled={selectedCount === 0}
              onSelect={() => void run("selected", format)}
            >
              <FormatIcon />
              Các dòng đã chọn ({selectedCount})
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={() => void run("all", format)}>
              <FormatIcon />
              Tất cả theo bộ lọc ({total})
            </DropdownMenuItem>
          </div>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
