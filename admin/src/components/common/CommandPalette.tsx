import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { MagnifyingGlass, PlusCircle, type Icon } from "@phosphor-icons/react";
import * as Dialog from "@radix-ui/react-dialog";
import { useNavigate } from "react-router-dom";

import { Input } from "@/components/ui/input";
import { NAV_GROUPS } from "@/constants/navConstant";
import { cn } from "@/lib/utils";
import { PATHS } from "@/routers/paths";

interface PaletteItem {
  label: string;
  hint: string;
  to: string;
  icon: Icon;
}

const ITEMS: PaletteItem[] = [
  { label: "Thêm sản phẩm mới", hint: "Thao tác nhanh", to: PATHS.productCreate, icon: PlusCircle },
  ...NAV_GROUPS.flatMap((group) =>
    group.items.map((item) => ({
      label: item.label,
      hint: group.title,
      to: item.to,
      icon: item.icon,
    })),
  ),
];

/** Bỏ dấu tiếng Việt để gõ "san pham" vẫn tìm ra "Sản phẩm" */
const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .toLowerCase()
    .trim();

function PaletteBody({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();
  const listRef = useRef<HTMLUListElement>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  const results = useMemo(() => {
    const keyword = normalize(query);
    return keyword
      ? ITEMS.filter((item) => normalize(`${item.label} ${item.hint}`).includes(keyword))
      : ITEMS;
  }, [query]);

  // Giữ mục đang chọn luôn nằm trong vùng nhìn thấy khi cuộn bằng phím mũi tên
  useEffect(() => {
    listRef.current
      ?.querySelector('[data-active="true"]')
      ?.scrollIntoView({ block: "nearest" });
  }, [active, results]);

  const go = (item: PaletteItem | undefined) => {
    if (!item) return;
    onClose();
    navigate(item.to);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((i) => (results.length ? (i + 1) % results.length : 0));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((i) => (results.length ? (i - 1 + results.length) % results.length : 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      go(results[active]);
    }
  };

  return (
    <>
      <div className="flex items-center gap-3 border-b border-border px-5">
        <MagnifyingGlass className="size-5 shrink-0 text-muted-foreground" />
        <Input
          autoFocus
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
          }}
          onKeyDown={onKeyDown}
          placeholder="Tìm trang hoặc thao tác..."
          aria-label="Tìm trang hoặc thao tác"
          className="h-14 rounded-none border-0 px-0 text-[15px] focus-visible:ring-0"
        />
        <kbd className="rounded-md border border-border px-1.5 py-0.5 text-[11px] text-muted-foreground">
          Esc
        </kbd>
      </div>

      <ul ref={listRef} className="max-h-80 overflow-y-auto p-2">
        {results.length === 0 && (
          <li className="px-3 py-8 text-center text-sm text-muted-foreground">
            Không tìm thấy kết quả phù hợp
          </li>
        )}

        {results.map((item, index) => (
          <li key={item.to + item.label}>
            <button
              type="button"
              data-active={index === active}
              onMouseMove={() => setActive(index)}
              onClick={() => go(item)}
              className={cn(
                "flex h-12 w-full items-center gap-3 rounded-xl px-3 text-left text-sm transition-colors outline-none",
                index === active ? "bg-accent text-foreground" : "text-muted-foreground",
              )}
            >
              <item.icon className="size-5 shrink-0" />
              <span className="flex-1 truncate font-medium">{item.label}</span>
              <span className="text-xs text-muted-foreground">{item.hint}</span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/** Tìm nhanh trang (Ctrl/⌘ + K). Nội dung chỉ được dựng khi mở nên mỗi lần mở là ô tìm kiếm mới */
export default function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-60 bg-black/60 backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in-0" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed top-[15vh] left-1/2 z-60 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 overflow-hidden rounded-2xl border border-border bg-popover text-popover-foreground shadow-2xl data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
        >
          <Dialog.Title className="sr-only">Tìm kiếm nhanh</Dialog.Title>
          <PaletteBody onClose={() => onOpenChange(false)} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
