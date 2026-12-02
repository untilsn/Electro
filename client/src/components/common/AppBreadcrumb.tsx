import { Fragment } from "react";
import { CaretRightIcon } from "@phosphor-icons/react";
import { Link } from "react-router-dom";

import { cn } from "@/lib/utils";

export interface BreadcrumbItem {
  label: string;
  /** Bỏ trống = mục hiện tại (không bấm được) */
  to?: string;
}

interface AppBreadcrumbProps {
  items: BreadcrumbItem[];
  className?: string;
}

/** Đường dẫn "Trang chủ > Cửa hàng > Điện thoại". Mục cuối là trang hiện tại. */
const AppBreadcrumb = ({ items, className }: AppBreadcrumbProps) => (
  <nav aria-label="Breadcrumb" className={cn("border-b border-border bg-white", className)}>
    <ol className="container flex flex-wrap items-center gap-1.5 py-3 text-sm">
      {items.map((item, index) => {
        const isLast = index === items.length - 1;

        return (
          <Fragment key={`${item.label}-${index}`}>
            <li className="min-w-0">
              {item.to && !isLast ? (
                <Link to={item.to} className="font-light text-gray-500 transition-colors hover:text-primary">
                  {item.label}
                </Link>
              ) : (
                <span aria-current={isLast ? "page" : undefined} className="font-medium text-gray-800">
                  {item.label}
                </span>
              )}
            </li>
            {!isLast && (
              <li aria-hidden="true" className="text-gray-400">
                <CaretRightIcon className="size-3.5" />
              </li>
            )}
          </Fragment>
        );
      })}
    </ol>
  </nav>
);

export default AppBreadcrumb;
