import BackLink from "@/components/common/BackLink";
import { useCategories } from "@/hooks/useCategories";
import { PATHS } from "@/routers/paths";

import CategoryForm from "./components/CategoryForm";
import { CategoryPageSkeleton } from "./components/CategoryPageShell";

/** /categories/create – thứ tự mặc định = thứ tự lớn nhất hiện có + 1 để danh mục mới nằm cuối */
export default function CategoryCreatePage() {
  const { data, isPending } = useCategories({
    page: 1,
    limit: 1,
    sortBy: "order",
    sortOrder: "desc",
  });

  // defaultValues của form chỉ đọc lúc mount nên chờ có số thứ tự rồi mới dựng form
  const nextOrder = (data?.items[0]?.order ?? -1) + 1;

  return (
    <div className="space-y-5">
      <BackLink to={PATHS.categories}>Danh mục</BackLink>
      {isPending ? <CategoryPageSkeleton /> : <CategoryForm mode="create" nextOrder={nextOrder} />}
    </div>
  );
}
