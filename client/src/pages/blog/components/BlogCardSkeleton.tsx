import { Skeleton } from "@/components/ui/skeleton";

const BlogCardSkeleton = () => (
  <div className="flex flex-col gap-3" aria-hidden="true">
    <Skeleton className="aspect-3/2 w-full" />
    <Skeleton className="h-4 w-40" />
    <Skeleton className="h-6 w-3/4" />
    <Skeleton className="h-4 w-1/3" />
    <Skeleton className="h-4 w-full" />
  </div>
);

export default BlogCardSkeleton;
