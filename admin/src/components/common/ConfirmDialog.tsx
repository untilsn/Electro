import { useState, type ReactNode } from "react";
import { CircleNotch, Warning } from "@phosphor-icons/react";
import * as AlertDialog from "@radix-ui/react-alert-dialog";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  /** danger: thao tác không hoàn tác (xóa) · warning: thao tác ảnh hưởng hiển thị / cần cân nhắc */
  tone?: "danger" | "warning";
  /** Bắt người dùng gõ lại đúng cụm này mới cho xác nhận (dùng cho thao tác xóa nặng) */
  requireText?: string;
  /** Trạng thái đang xử lý do bên ngoài điều khiển (vd mutation.isPending) */
  loading?: boolean;
  /** false: dialog không tự đóng sau onConfirm, bên ngoài tự đóng (vd trong onSuccess). Mặc định true */
  closeOnConfirm?: boolean;
  /** Chạy khi xác nhận; mặc định modal tự đóng khi xong, nếu ném lỗi thì giữ nguyên để người dùng xử lý */
  onConfirm: () => void | Promise<unknown>;
}

function Body({
  title,
  description,
  confirmLabel = "Xác nhận",
  cancelLabel = "Hủy",
  tone = "warning",
  requireText,
  loading = false,
  closeOnConfirm = true,
  onConfirm,
  onClose,
}: Omit<ConfirmDialogProps, "open" | "onOpenChange"> & { onClose: () => void }) {
  const [busy, setBusy] = useState(false);
  const [typed, setTyped] = useState("");
  const pending = busy || loading;
  const locked = Boolean(requireText) && typed.trim() !== requireText;
  const isDanger = tone === "danger";

  const handleConfirm = async () => {
    setBusy(true);
    try {
      await onConfirm();
      if (closeOnConfirm) onClose();
    } catch {
      // Component gọi tự báo lỗi (toast); giữ modal mở để thử lại hoặc hủy
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <AlertDialog.Overlay className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] data-[state=open]:animate-in data-[state=open]:fade-in-0" />
      <AlertDialog.Content className="fixed top-1/2 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-3xl border border-border bg-popover p-6 text-popover-foreground shadow-2xl outline-none data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95">
        <div className="flex gap-4">
          <span
            className={cn(
              "flex size-12 shrink-0 items-center justify-center rounded-2xl",
              isDanger ? "bg-danger/15 text-danger" : "bg-warning/15 text-warning",
            )}
          >
            <Warning className="size-6" weight="duotone" />
          </span>
          <div className="min-w-0 space-y-1.5">
            <AlertDialog.Title className="text-lg font-semibold">{title}</AlertDialog.Title>
            <AlertDialog.Description asChild>
              <div className="text-sm leading-relaxed text-muted-foreground">{description}</div>
            </AlertDialog.Description>
          </div>
        </div>

        {requireText && (
          <div className="mt-5 space-y-2">
            <p className="text-sm text-muted-foreground">
              Gõ <span className="font-semibold text-foreground">{requireText}</span> để xác nhận:
            </p>
            <Input
              autoFocus
              value={typed}
              onChange={(event) => setTyped(event.target.value)}
              aria-label="Nhập để xác nhận"
              disabled={pending}
            />
          </div>
        )}

        <div className="mt-6 flex justify-end gap-3">
          <AlertDialog.Cancel asChild>
            <Button variant="outline" disabled={pending}>
              {cancelLabel}
            </Button>
          </AlertDialog.Cancel>
          <Button
            variant={isDanger ? "destructive" : "default"}
            disabled={pending || locked}
            onClick={() => void handleConfirm()}
          >
            {pending && <CircleNotch className="animate-spin" />}
            {confirmLabel}
          </Button>
        </div>
      </AlertDialog.Content>
    </>
  );
}

/** Modal cảnh báo (Radix AlertDialog): không đóng khi bấm ra ngoài vì là thao tác cần xác nhận */
export default function ConfirmDialog({ open, onOpenChange, ...rest }: ConfirmDialogProps) {
  return (
    <AlertDialog.Root open={open} onOpenChange={onOpenChange}>
      <AlertDialog.Portal>
        <Body {...rest} onClose={() => onOpenChange(false)} />
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
