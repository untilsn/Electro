import { ChatCircleDots, Package, Ticket, User } from "@phosphor-icons/react";
import { Link, Outlet, useMatch } from "react-router-dom";

import AppBreadcrumb from "@/components/common/AppBreadcrumb";
import ChatUnreadBadge from "@/components/chat/ChatUnreadBadge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useChatEnabled } from "@/hooks/useChat";
import { PATHS } from "@/routers/paths";

import ProfileHeader from "./components/ProfileHeader";

const TABS = [
  { value: "account", label: "Hồ sơ", to: PATHS.profileAccount, icon: User },
  { value: "orders", label: "Đơn hàng", to: PATHS.profileOrders, icon: Package },
  { value: "coupons", label: "Mã giảm giá", to: PATHS.profileCoupons, icon: Ticket },
  { value: "chat", label: "Tin nhắn", to: PATHS.profileChat, icon: ChatCircleDots },
] as const;

/**
 * Khung trang tài khoản: Profile Header + tab điều hướng luôn giữ nguyên khi đổi tab.
 * Mỗi tab là một route con (render vào <Outlet />) nên có URL riêng, refresh hoặc vào thẳng đều được.
 */
export default function ProfilePage() {
  // Tab đang mở suy ra từ URL (không giữ state riêng) -> luôn khớp khi back/forward hoặc vào thẳng link
  const isOrders = useMatch({ path: PATHS.profileOrders, end: false });
  const isCoupons = useMatch(PATHS.profileCoupons);
  const isChat = useMatch(PATHS.profileChat);
  const activeTab = isChat ? "chat" : isCoupons ? "coupons" : isOrders ? "orders" : "account";

  // Chỉ tài khoản role `user` có tab Tin nhắn (admin trả lời ở trang quản trị)
  const chatEnabled = useChatEnabled();
  const tabs = TABS.filter(({ value }) => value !== "chat" || chatEnabled);

  return (
    <>
      <AppBreadcrumb items={[{ label: "Trang chủ", to: PATHS.home }, { label: "Tài khoản" }]} />

      <div className="container space-y-8 py-8 sm:py-10">
        <ProfileHeader />

        <Tabs value={activeTab} className="gap-8">
          {/* Mobile: tab cuộn ngang nếu tràn; từ sm trở lên căn giữa như các tab khác của Electro */}
          <TabsList
            aria-label="Điều hướng tài khoản"
            className="justify-start overflow-x-auto overflow-y-hidden sm:justify-center"
          >
            {tabs.map(({ value, label, to, icon: Icon }) => (
              <TabsTrigger key={value} value={value} asChild>
                <Link to={to}>
                  <Icon className="size-5" aria-hidden="true" />
                  {label}
                  {value === "chat" && <ChatUnreadBadge />}
                </Link>
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value={activeTab} className="mx-auto w-full max-w-4xl">
            <Outlet />
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
}
