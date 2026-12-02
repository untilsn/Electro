import type { ComponentProps } from "react";
import { Moon, Sun } from "@phosphor-icons/react";

import { useTheme } from "@/hooks/useTheme";
import { cn } from "@/lib/utils";

interface ThemeToggleProps extends Omit<ComponentProps<"button">, "children"> {
  /** `icon`: 1 nút tròn đổi sáng ↔ tối (header, login) · `segmented`: 2 nút Sáng | Tối (trang Cài đặt) */
  variant?: "segmented" | "icon";
}

/**
 * Nút đổi giao diện sáng/tối.
 * Ở dạng `icon`, các props còn lại (ref, aria-*, sự kiện) được chuyển vào <button>
 * để bọc được bằng <Tooltip>.
 */
export default function ThemeToggle({
  variant = "icon",
  className,
  onClick,
  ...buttonProps
}: ThemeToggleProps) {
  const { theme, setMode, toggleTheme } = useTheme();

  if (variant === "icon") {
    return (
      <button
        type="button"
        aria-label={theme === "dark" ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối"}
        {...buttonProps}
        onClick={(event) => {
          onClick?.(event); // giữ onClick do Tooltip truyền vào (để đóng chú thích)
          toggleTheme();
        }}
        className={cn(
          "flex size-11 items-center justify-center rounded-full text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/40",
          className,
        )}
      >
        {theme === "dark" ? <Sun className="size-6" /> : <Moon className="size-6" />}
      </button>
    );
  }

  const options = [
    { value: "light", label: "Sáng", Icon: Sun },
    { value: "dark", label: "Tối", Icon: Moon },
  ] as const;

  return (
    <div
      role="radiogroup"
      aria-label="Giao diện"
      className={cn("grid grid-cols-2 gap-1 rounded-2xl bg-background p-1", className)}
    >
      {options.map(({ value, label, Icon }) => {
        const active = theme === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => setMode(value)}
            className={cn(
              "flex h-9 items-center justify-center gap-2 rounded-xl text-sm font-medium transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40",
              active
                ? "bg-card text-foreground shadow-card"
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Icon className="size-4.5" weight={active ? "fill" : "regular"} />
            {label}
          </button>
        );
      })}
    </div>
  );
}
