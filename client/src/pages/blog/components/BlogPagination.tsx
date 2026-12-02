import { Link } from "react-router-dom";
import { CaretLeft, CaretRight } from "@phosphor-icons/react";

import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
} from "@/components/ui/pagination";

interface BlogPaginationProps {
  page: number;
  totalPages: number;
  /** Trả về URL (query string) của trang `page` */
  getHref: (page: number) => string;
}

/** 1 ... 4 5 [6] 7 8 ... 20 */
const getPageItems = (page: number, totalPages: number): (number | "gap")[] => {
  const pages = new Set(
    [1, totalPages, page - 1, page, page + 1].filter((p) => p >= 1 && p <= totalPages),
  );
  const sorted = [...pages].sort((a, b) => a - b);

  return sorted.flatMap((p, i) => (i > 0 && p - sorted[i - 1] > 1 ? ["gap" as const, p] : [p]));
};

const BlogPagination = ({ page, totalPages, getHref }: BlogPaginationProps) => {
  if (totalPages <= 1) return null;

  return (
    <Pagination className="mt-10">
      <PaginationContent>
        {page > 1 && (
          <PaginationItem>
            <PaginationLink asChild size="default" className="gap-1 px-2.5">
              <Link to={getHref(page - 1)} aria-label="Trang trước">
                <CaretLeft />
                <span className="hidden sm:block">Trước</span>
              </Link>
            </PaginationLink>
          </PaginationItem>
        )}

        {getPageItems(page, totalPages).map((item, index) =>
          item === "gap" ? (
            <PaginationItem key={`gap-${index}`}>
              <PaginationEllipsis />
            </PaginationItem>
          ) : (
            <PaginationItem key={item}>
              <PaginationLink asChild isActive={item === page}>
                <Link to={getHref(item)}>{item}</Link>
              </PaginationLink>
            </PaginationItem>
          ),
        )}

        {page < totalPages && (
          <PaginationItem>
            <PaginationLink asChild size="default" className="gap-1 px-2.5">
              <Link to={getHref(page + 1)} aria-label="Trang sau">
                <span className="hidden sm:block">Sau</span>
                <CaretRight />
              </Link>
            </PaginationLink>
          </PaginationItem>
        )}
      </PaginationContent>
    </Pagination>
  );
};

export default BlogPagination;
