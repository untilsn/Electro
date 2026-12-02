import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "@phosphor-icons/react";

import { PATHS } from "@/routers/paths";
import type { BlogNeighbor } from "@/types/blog";

interface BlogPostNavProps {
  /** Bài cũ hơn */
  prev: BlogNeighbor | null;
  /** Bài mới hơn */
  next: BlogNeighbor | null;
}

const BlogPostNav = ({ prev, next }: BlogPostNavProps) => {
  if (!prev && !next) return null;

  return (
    <nav
      aria-label="Bài viết trước và sau"
      className="grid grid-cols-1 divide-y divide-border border-y border-border sm:grid-cols-2 sm:divide-x sm:divide-y-0"
    >
      {prev ? (
        <Link
          to={PATHS.blogDetail(prev.slug)}
          className="group flex items-center gap-4 px-2 py-5 sm:px-6"
        >
          <ArrowLeft className="size-5 shrink-0 text-gray-500 group-hover:text-primary-hover" />
          <span className="flex min-w-0 flex-col gap-1">
            <span className="text-sm text-primary-hover">Bài trước</span>
            <span className="line-clamp-2 text-sm text-gray-800">{prev.title}</span>
          </span>
        </Link>
      ) : (
        <span />
      )}

      {next ? (
        <Link
          to={PATHS.blogDetail(next.slug)}
          className="group flex items-center justify-end gap-4 px-2 py-5 text-right sm:px-6"
        >
          <span className="flex min-w-0 flex-col gap-1">
            <span className="text-sm text-primary-hover">Bài sau</span>
            <span className="line-clamp-2 text-sm text-gray-800">{next.title}</span>
          </span>
          <ArrowRight className="size-5 shrink-0 text-gray-500 group-hover:text-primary-hover" />
        </Link>
      ) : (
        <span />
      )}
    </nav>
  );
};

export default BlogPostNav;
