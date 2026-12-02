import { memo, useState, type FocusEvent } from "react";
import { ArrowRight, CaretDown, List, X } from "@phosphor-icons/react";
import { Link } from "react-router-dom";

import { cn } from "@/lib/utils";

import { HEADER_LINKS } from "@/constants/headerConstant";
import type { HeaderCategory } from "../types";

interface CategoryMenuProps {
  categories?: HeaderCategory[];
  /** Đang tải danh mục lần đầu */
  loading?: boolean;
}

const CategoryMenu = ({ categories = [], loading = false }: CategoryMenuProps) => {
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);

  // Đóng khi focus rời khỏi toàn bộ menu (hỗ trợ bàn phím)
  const handleBlur = (e: FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) close();
  };

  return (
    <div
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={close}
      onBlur={handleBlur}
      onKeyDown={(e) => e.key === "Escape" && close()}
    >
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls="category-menu"
        onClick={() => setOpen((prev) => !prev)}
        className={cn(
          "flex h-full w-full items-center justify-between gap-3 px-4 py-3.5 text-sm font-medium transition-colors duration-200 hover:bg-primary hover:text-white",
          open ? "bg-primary text-white" : "bg-transparent text-gray-800",
        )}
      >
        <span className="flex items-center gap-3">
          {open ? (
            <X className="size-5" aria-hidden="true" />
          ) : (
            <List className="size-5" aria-hidden="true" />
          )}
          Duyệt danh mục
        </span>
        <CaretDown
          className={cn("size-4 transition-transform duration-200", open && "rotate-180")}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          id="category-menu"
          className="absolute inset-x-0 top-full z-50 animate-in overflow-hidden bg-white shadow-card duration-200 fade-in-0 slide-in-from-top-2"
        >
          {loading && (
            <ul aria-busy="true" aria-label="Đang tải danh mục">
              {Array.from({ length: 5 }, (_, index) => (
                <li key={index} className="border-b border-border px-5 py-3">
                  <span className="block h-4 w-2/3 animate-pulse rounded bg-gray-200" />
                </li>
              ))}
            </ul>
          )}

          {!loading && categories.length === 0 && (
            <p className="border-b border-border px-5 py-3 text-sm font-light text-gray-500">
              Chưa có danh mục nào.
            </p>
          )}

          {categories.length > 0 && (
            <ul className="max-h-80 overflow-y-auto">
              {categories.map((category) => (
                <li key={category.id}>
                  <Link
                    to={`${HEADER_LINKS.shop}?category=${category.slug ?? category.id}`}
                    onClick={close}
                    className="block border-b border-border px-5 py-3 text-sm text-gray-800 capitalize transition-colors hover:bg-primary-light hover:text-primary"
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          )}

          <Link
            to={HEADER_LINKS.shop}
            onClick={close}
            className="flex items-center justify-between px-5 py-3 text-sm font-medium text-primary transition-colors hover:bg-primary-light"
          >
            Xem tất cả sản phẩm
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      )}
    </div>
  );
};

export default memo(CategoryMenu);
