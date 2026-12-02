import type { FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Image, MagnifyingGlass } from "@phosphor-icons/react";

import ImageWithFallback from "@/components/common/ImageWithFallback";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { BLOG_ABOUT_TEXT } from "@/constants/blogConstant";
import { useBlogTags, useFeaturedBlogs } from "@/hooks/useBlogs";
import { cn } from "@/lib/utils";
import { PATHS } from "@/routers/paths";
import { formatDate } from "@/utils/format";

const Widget = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="border-b border-border pb-6">
    <h3 className="mb-4 text-base font-medium text-gray-800">{title}</h3>
    {children}
  </section>
);

/** Tìm kiếm luôn đưa về trang danh sách (/blog?search=...) dù đang ở trang nào */
const SearchBox = ({ defaultValue }: { defaultValue: string }) => {
  const navigate = useNavigate();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const keyword = String(new FormData(event.currentTarget).get("search") ?? "").trim();
    navigate(keyword ? `${PATHS.blog}?search=${encodeURIComponent(keyword)}` : PATHS.blog);
  };

  return (
    <form onSubmit={handleSubmit} role="search" className="flex">
      <Input
        name="search"
        type="search"
        defaultValue={defaultValue}
        placeholder="Tìm bài viết..."
        aria-label="Tìm bài viết"
        className="h-10 border-r-0"
      />
      <Button type="submit" size="icon" className="size-10" aria-label="Tìm kiếm">
        <MagnifyingGlass weight="bold" />
      </Button>
    </form>
  );
};

const TagsWidget = ({ activeTag }: { activeTag: string }) => {
  const { data: tags, isPending } = useBlogTags();

  if (isPending) {
    return (
      <Widget title="Chủ đề">
        <div className="flex flex-col gap-3">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-4 w-2/3" />
          ))}
        </div>
      </Widget>
    );
  }

  if (!tags || tags.length === 0) return null;

  return (
    <Widget title="Chủ đề">
      <ul className="flex flex-col gap-2.5">
        {tags.map(({ tag, count }) => (
          <li key={tag}>
            <Link
              to={`${PATHS.blog}?tag=${encodeURIComponent(tag)}`}
              className={cn(
                "inline-flex items-center gap-2 text-sm text-gray-600 transition-colors hover:text-primary-hover",
                tag === activeTag && "font-medium text-primary-hover",
              )}
            >
              {tag}
              <span className="bg-gray-200 px-1.5 py-0.5 text-xs text-gray-600">{count}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Widget>
  );
};

const FeaturedWidget = () => {
  const { data: posts, isPending } = useFeaturedBlogs(3);

  if (isPending) {
    return (
      <Widget title="Bài viết nổi bật">
        <div className="flex flex-col gap-4">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex gap-3">
              <Skeleton className="size-16 shrink-0" />
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-3 w-1/2" />
                <Skeleton className="h-4 w-full" />
              </div>
            </div>
          ))}
        </div>
      </Widget>
    );
  }

  if (!posts || posts.length === 0) return null;

  return (
    <Widget title="Bài viết nổi bật">
      <ul className="flex flex-col gap-4">
        {posts.map((post) => (
          <li key={post.id}>
            <Link to={PATHS.blogDetail(post.slug)} className="group flex gap-3">
              <ImageWithFallback
                src={post.thumbnail}
                alt=""
                fallbackIcon={Image}
                iconClassName="size-6"
                className="size-16 shrink-0 bg-gray-200 object-cover"
              />
              <span className="flex min-w-0 flex-col gap-1">
                <time dateTime={post.publishedAt} className="text-xs text-gray-500">
                  {formatDate(post.publishedAt)}
                </time>
                <span className="line-clamp-2 text-sm text-gray-800 transition-colors group-hover:text-primary-hover">
                  {post.title}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Widget>
  );
};

const BlogSidebar = () => {
  const [searchParams] = useSearchParams();
  const search = searchParams.get("search") ?? "";
  const activeTag = searchParams.get("tag") ?? "";

  return (
    <aside aria-label="Thanh bên blog" className="flex flex-col gap-8">
      {/* key: xóa bộ lọc / đổi từ khóa ở nơi khác thì ô tìm kiếm tự cập nhật theo */}
      <SearchBox key={search} defaultValue={search} />
      <TagsWidget activeTag={activeTag} />
      <FeaturedWidget />
      <Widget title="Về blog">
        <p className="text-sm text-gray-500">{BLOG_ABOUT_TEXT}</p>
      </Widget>
    </aside>
  );
};

export default BlogSidebar;
