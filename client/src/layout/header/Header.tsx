import { useCallback, useState } from "react";

import { useCategoriesQuery } from "@/pages/products/hooks/useShopData";

import CategoryMenu from "./components/CategoryMenu";
import MainHeader from "./components/MainHeader";
import MobileMenu from "./components/MobileMenu";
import PrimaryNav from "./components/PrimaryNav";
import TopBar from "./components/TopBar";
import UserMenu from "./components/UserMenu";
import type { HeaderCategory } from "./types";

interface HeaderProps {
  /** Truyền vào để ghi đè; bỏ trống thì Header tự lấy danh mục từ API (GET /categories) */
  categories?: HeaderCategory[];
}

/**
 * Lưu ý: thanh nav bên dưới dùng `sticky`, nên <Header /> phải là con trực tiếp
 * của một container cao hơn nó (ví dụ layout root), không bọc trong thẻ có chiều cao vừa khít.
 */
const Header = ({ categories: categoriesProp }: HeaderProps) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { data, isPending } = useCategoriesQuery();

  const categories: HeaderCategory[] = categoriesProp ?? data ?? [];

  const openMobile = useCallback(() => setMobileOpen(true), []);
  const closeMobile = useCallback(() => setMobileOpen(false), []);

  return (
    <>
      <header className="bg-gray-900">
        <div className="container">
          <TopBar />
          <MainHeader menuOpen={mobileOpen} onMenuClick={openMobile} />
        </div>
      </header>

      {/* Thanh nav chính – chỉ hiện từ lg trở lên, dính đầu trang khi cuộn */}
      <div className="sticky top-0 z-40 hidden w-full bg-white shadow-item lg:block">
        <nav aria-label="Điều hướng chính" className="container grid grid-cols-4 items-stretch">
          <CategoryMenu categories={categories} loading={!categoriesProp && isPending} />
          <PrimaryNav className="col-span-2 border-x border-border" />
          <UserMenu />
        </nav>
      </div>

      <MobileMenu open={mobileOpen} onClose={closeMobile} categories={categories} />
    </>
  );
};

export default Header;
