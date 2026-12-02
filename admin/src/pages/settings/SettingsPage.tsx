import { Moon, Sun } from "@phosphor-icons/react";

import ThemeToggle from "@/components/common/ThemeToggle";
import UserAvatar from "@/components/common/UserAvatar";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/hooks/useTheme";

export default function SettingsPage() {
  const { user } = useAuth();
  const { theme } = useTheme();

  return (
    <div className="grid max-w-3xl gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Tài khoản</CardTitle>
        </CardHeader>
        <div className="flex items-center gap-4">
          <UserAvatar src={user?.avatar} name={user?.name ?? ""} className="size-16 text-2xl" />
          <div className="min-w-0">
            <p className="truncate text-lg font-medium">{user?.name}</p>
            <p className="truncate text-sm text-muted-foreground">{user?.email}</p>
          </div>
        </div>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Giao diện</CardTitle>
        </CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            {theme === "dark" ? <Moon className="size-5" /> : <Sun className="size-5" />}
            Đang dùng giao diện {theme === "dark" ? "tối" : "sáng"}. Lựa chọn được ghi nhớ trên
            trình duyệt này.
          </p>
          <ThemeToggle variant="segmented" className="w-56" />
        </div>
      </Card>
    </div>
  );
}
