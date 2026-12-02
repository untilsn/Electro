import { useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";

import AppBreadcrumb from "@/components/common/AppBreadcrumb";
import { Button } from "@/components/ui/button";
import { BLOG_PAGE_SIZE } from "@/constants/blogConstant";
import { useBlogs } from "@/hooks/useBlogs";
import { PATHS } from "@/routers/paths";
import { getErrorMessage } from "@/utils/error";

import BlogCard from "./components/BlogCard";
import BlogCardSkeleton from "./components/BlogCardSkeleton";
import BlogPagination from "./components/BlogPagination";
import BlogSidebar from "./components/BlogSidebar";
import PageHeader from "@/components/common/PageHeader";

export default function BlogPage() {
  const [searchParams] = useSearchParams();

  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const tag = searchParams.get("tag") ?? "";
  const search = searchParams.get("search") ?? "";

  const { data, isPending, isError, error, refetch } = useBlogs({
    page,
    limit: BLOG_PAGE_SIZE,
    tag,
    search,
  });

  // Đổi trang chỉ đổi query nên ScrollToTop (theo pathname) không chạy -> tự cuộn lên đầu
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [page]);

  const getHref = (target: number) => {
    const next = new URLSearchParams(searchParams);
    if (target > 1) next.set("page", String(target));
    else next.delete("page");
    const query = next.toString();
    return query ? `?${query}` : PATHS.blog;
  };

  const isFiltering = Boolean(tag || search);

  return (
    <>
      <PageHeader
        title="Tin tức & Blog"
        subtitle="Khám phá kiến thức, xu hướng và những chia sẻ hữu ích."
      />
      <AppBreadcrumb items={[{ label: "Trang chủ", to: PATHS.home }, { label: "Blog" }]} />

      <div className="container">
        <div className="grid-layout">
          <div className="col-span-12 lg:col-span-9">
            {isFiltering && (
              <div className="mb-8 flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4 text-sm text-gray-600">
                <p>
                  {tag && (
                    <>
                      Chủ đề: <strong className="font-medium text-gray-800">{tag}</strong>
                    </>
                  )}
                  {tag && search && " · "}
                  {search && (
                    <>
                      Từ khóa: <strong className="font-medium text-gray-800">{search}</strong>
                    </>
                  )}
                </p>
                <Link to={PATHS.blog} className="text-primary-hover hover:text-primary-dark">
                  Xóa bộ lọc
                </Link>
              </div>
            )}

            {isPending ? (
              <div className="flex flex-col gap-12">
                {[0, 1].map((i) => (
                  <BlogCardSkeleton key={i} />
                ))}
              </div>
            ) : isError ? (
              <div className="flex flex-col items-center gap-4 py-16 text-center">
                <p className="text-gray-600">{getErrorMessage(error, "Không tải được bài viết")}</p>
                <Button onClick={() => refetch()}>Thử lại</Button>
              </div>
            ) : data.data.length === 0 ? (
              <p className="py-16 text-center text-gray-500">
                {isFiltering ? "Không có bài viết nào phù hợp." : "Chưa có bài viết nào."}
              </p>
            ) : (
              <>
                <div className="flex flex-col gap-12">
                  {data.data.map((post) => (
                    <BlogCard key={post.id} post={post} />
                  ))}
                </div>

                <BlogPagination
                  page={data.pagination.page}
                  totalPages={data.pagination.totalPages}
                  getHref={getHref}
                />
              </>
            )}
          </div>

          <div className="col-span-12 lg:col-span-3">
            <BlogSidebar />
          </div>
        </div>
      </div>
    </>
  );
}
