import { isAxiosError } from "axios";
import { Link, useParams } from "react-router-dom";
import { Image } from "@phosphor-icons/react";

import AppBreadcrumb from "@/components/common/AppBreadcrumb";
import ImageWithFallback from "@/components/common/ImageWithFallback";
import UserAvatar from "@/components/common/UserAvatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useBlogDetail } from "@/hooks/useBlogs";
import { PATHS } from "@/routers/paths";
import { getErrorMessage } from "@/utils/error";
import { formatDate } from "@/utils/format";

import BlogCard from "./components/BlogCard";
import BlogContent from "./components/BlogContent";
import BlogPostNav from "./components/BlogPostNav";
import BlogShare from "./components/BlogShare";
import BlogSidebar from "./components/BlogSidebar";
import BlogTags from "./components/BlogTags";
import PageHeader from "@/components/common/PageHeader";

const DetailSkeleton = () => (
  <div className="flex flex-col gap-4" aria-hidden="true">
    <Skeleton className="aspect-3/2 w-full" />
    <Skeleton className="h-8 w-3/4" />
    <Skeleton className="h-4 w-40" />
    <Skeleton className="h-4 w-full" />
    <Skeleton className="h-4 w-full" />
    <Skeleton className="h-4 w-2/3" />
  </div>
);

export default function BlogDetailPage() {
  const { slug = "" } = useParams();
  const { data, isPending, isError, error, refetch } = useBlogDetail(slug);

  const notFound = isAxiosError(error) && error.response?.status === 404;
  const blog = data?.blog;

  return (
    <>
      <PageHeader
        title="Chi tiết bài viết"
        subtitle="Cùng khám phá những nội dung thú vị và hữu ích."
      />

      <AppBreadcrumb
        items={[
          { label: "Trang chủ", to: PATHS.home },
          { label: "Blog", to: PATHS.blog },
          { label: blog?.title ?? "Bài viết" },
        ]}
      />

      <div className="container">
        <div className="grid-layout">
          <div className="col-span-12 lg:col-span-9">
            {isPending ? (
              <DetailSkeleton />
            ) : isError || !data || !blog ? (
              <div className="flex flex-col items-center gap-4 py-16 text-center">
                <p className="text-gray-600">
                  {notFound
                    ? "Bài viết không tồn tại hoặc đã bị gỡ."
                    : getErrorMessage(error, "Không tải được bài viết")}
                </p>
                {notFound ? (
                  <Button asChild>
                    <Link to={PATHS.blog}>Về trang Blog</Link>
                  </Button>
                ) : (
                  <Button onClick={() => refetch()}>Thử lại</Button>
                )}
              </div>
            ) : (
              <>
                <article>
                  <div className="aspect-3/2 overflow-hidden bg-gray-200">
                    <ImageWithFallback
                      src={blog.thumbnail}
                      alt={blog.title}
                      fallbackIcon={Image}
                      loading="eager"
                      className="size-full object-cover"
                    />
                  </div>

                  <h1 className="mt-6 text-2xl leading-snug font-medium text-gray-800 sm:text-3xl">
                    {blog.title}
                  </h1>

                  <p className="mt-2 text-sm text-gray-500">
                    {blog.author && <span>bởi {blog.author.name}, </span>}
                    <time dateTime={blog.publishedAt}>{formatDate(blog.publishedAt)}</time>
                  </p>
                  <BlogTags tags={blog.tags} className="mt-1" />

                  <div className="mt-6">
                    <BlogContent html={blog.content} />
                  </div>

                  <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6">
                    <div className="flex flex-wrap items-center gap-2 text-sm text-gray-600">
                      {blog.tags.length > 0 && (
                        <>
                          <span>Thẻ:</span>
                          {blog.tags.map((tag) => (
                            <Badge key={tag} variant="outline" asChild>
                              <Link
                                to={`${PATHS.blog}?tag=${encodeURIComponent(tag)}`}
                                className="px-3 py-1 text-gray-600 hover:border-primary"
                              >
                                {tag}
                              </Link>
                            </Badge>
                          ))}
                        </>
                      )}
                    </div>
                    <BlogShare title={blog.title} />
                  </div>
                </article>

                {blog.author && (
                  <section
                    aria-label="Tác giả"
                    className="mt-10 flex items-center gap-4 bg-gray-100 p-6"
                  >
                    <UserAvatar
                      src={blog.author.avatar}
                      name={blog.author.name}
                      className="size-16 text-xl"
                    />
                    <div>
                      <p className="text-xs text-gray-500">Đăng bởi</p>
                      <p className="font-medium text-gray-800">{blog.author.name}</p>
                    </div>
                  </section>
                )}

                <div className="mt-10">
                  <BlogPostNav prev={data.prev} next={data.next} />
                </div>

                {data.related.length > 0 && (
                  <section aria-label="Bài viết liên quan" className="mt-12">
                    <h2 className="mb-6 text-lg font-medium text-gray-800">Bài viết liên quan</h2>
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                      {data.related.map((post) => (
                        <BlogCard key={post.id} post={post} compact />
                      ))}
                    </div>
                  </section>
                )}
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
