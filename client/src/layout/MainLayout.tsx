import { Outlet } from "react-router-dom";

import ChatWidget from "@/components/chat/ChatWidget";
import ChatbotWidget from "@/components/chatbot/ChatbotWidget";
import ScrollToTop from "@/components/common/ScrollToTop";
import ScrollToTopButton from "@/components/common/ScrollToTopButton";
import { useCartSync } from "@/hooks/useCart";

import { Footer } from "./footer";
import { Header } from "./header";

/**
 * Header là con trực tiếp của khung `min-h-screen`, nên thanh nav `sticky` bên trong
 * Header sẽ dính đầu trang trong suốt quá trình cuộn.
 */
export default function MainLayout() {
  useCartSync(); // badge giỏ hàng ở header luôn khớp với giỏ trên server

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <ScrollToTop />
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <ScrollToTopButton />
      <ChatWidget />
      <ChatbotWidget />
    </div>
  );
}
