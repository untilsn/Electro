import { Link } from "react-router-dom";

import { cn } from "@/lib/utils";
import { PATHS } from "@/routers/paths";

interface BlogTagsProps {
  tags: string[];
  className?: string;
}

/** "trong laptop, đánh giá" - mỗi tag là link lọc danh sách theo tag */
const BlogTags = ({ tags, className }: BlogTagsProps) => {
  if (tags.length === 0) return null;

  return (
    <p className={cn("text-sm text-gray-500", className)}>
      trong{" "}
      {tags.map((tag, index) => (
        <span key={tag}>
          {index > 0 && ", "}
          <Link
            to={`${PATHS.blog}?tag=${encodeURIComponent(tag)}`}
            className="transition-colors hover:text-primary-hover"
          >
            {tag}
          </Link>
        </span>
      ))}
    </p>
  );
};

export default BlogTags;
