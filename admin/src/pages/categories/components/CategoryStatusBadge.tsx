import { Badge } from "@/components/ui/badge";

/** Chấm + chữ: không chỉ dựa vào màu để phân biệt trạng thái */
export default function CategoryStatusBadge({ isActive }: { isActive: boolean }) {
  return (
    <Badge variant={isActive ? "success" : "muted"}>
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {isActive ? "Đang hiển thị" : "Đang ẩn"}
    </Badge>
  );
}
