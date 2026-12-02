import { Link } from "react-router-dom";
import { Image } from "@phosphor-icons/react";

import ImageWithFallback from "@/components/common/ImageWithFallback";
import { cn } from "@/lib/utils";
import { PATHS } from "@/routers/paths";
import type { BlogListItem } from "@/types/blog";
import { formatDate } from "@/utils/format";

import BlogTags from "./BlogTags";

interface BlogCardProps {
  post: BlogListItem;
  /** Bản nhỏ cho "Bài viết liên quan": chữ nhỏ hơn, mô tả tối đa 4 dòng */
  compact?: boolean;
}

const BlogCard = ({ post, compact = false }: BlogCardProps) => {
  const href = PATHS.blogDetail(post.slug);

  return (
    <article className="flex flex-col">
      <Link to={href} className="block aspect-3/2 overflow-hidden bg-gray-200" tabIndex={-1}>
        <ImageWithFallback
          src={post.thumbnail}
          alt={post.title}
          fallbackIcon={Image}
          className="size-full object-cover transition-transform duration-500 hover:scale-105"
        />
      </Link>

      <div className={cn("flex flex-col", compact ? "gap-1.5 pt-4" : "gap-2 pt-5")}>
        <p className="text-sm text-gray-500">
          {post.author && <span>bởi {post.author.name}, </span>}
          <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
        </p>

        <h2 className={cn("font-medium text-gray-800", compact ? "text-base" : "text-xl")}>
          <Link to={href} className="transition-colors hover:text-primary-hover">
            {post.title}
          </Link>
        </h2>

        <BlogTags tags={post.tags} />

        <p className={cn("mt-2 text-sm text-gray-600", compact && "line-clamp-4")}>
          {post.excerpt}
        </p>

        <Link
          to={href}
          className="mt-1 w-fit text-sm font-medium text-primary-hover transition-colors hover:text-primary-dark"
        >
          Đọc thêm
        </Link>
      </div>
    </article>
  );
};

export default BlogCard;
