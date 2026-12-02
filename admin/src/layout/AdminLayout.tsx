import { Suspense, useCallback, useEffect, useState } from "react";
import { Outlet, ScrollRestoration } from "react-router-dom";

import CommandPalette from "@/components/common/CommandPalette";
import { Skeleton } from "@/components/ui/skeleton";
import { useAdminChatRealtime } from "@/hooks/useConversations";

import Header from "./header/Header";
import Sidebar from "./sidebar/Sidebar";

const SIDEBAR_STORAGE_KEY = "electro-admin:sidebar-collapsed";

const readCollapsed = () => {
  try {
    return localStorage.getItem(SIDEBAR_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
};

export default function AdminLayout() {
  useAdminChatRealtime(); // nhận tin nhắn realtime ở mọi trang quản trị (badge + toast)

  const [collapsed, setCollapsed] = useState(readCollapsed);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const toggleCollapse = useCallback(() => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SIDEBAR_STORAGE_KEY, next ? "1" : "0");
      } catch {
        // bỏ qua: chỉ mất việc ghi nhớ trạng thái
      }
      return next;
    });
  }, []);

  // Phím tắt Ctrl/⌘ + K mở ô tìm kiếm nhanh
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((open) => !open);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="flex min-h-screen w-full max-w-full bg-background">
      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={toggleCollapse}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex w-0 max-w-full min-w-0 flex-1 flex-col overflow-x-clip">
        <Header
          onOpenMobileMenu={() => setMobileOpen(true)}
          onOpenSearch={() => setSearchOpen(true)}
        />

        <main className="w-full max-w-full min-w-0 flex-1 px-4 pb-10 sm:px-8">
          <Suspense fallback={<Skeleton className="h-96 rounded-3xl" />}>
            <Outlet />
          </Suspense>
        </main>
      </div>

      <CommandPalette open={searchOpen} onOpenChange={setSearchOpen} />

      {/* Sang trang con thì về đầu trang; nút Back của trình duyệt thì giữ đúng vị trí cuộn cũ */}
      <ScrollRestoration />
    </div>
  );
}
