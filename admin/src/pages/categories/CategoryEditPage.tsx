import { useParams } from "react-router-dom";

import BackLink from "@/components/common/BackLink";
import { useCategory } from "@/hooks/useCategories";
import { PATHS } from "@/routers/paths";

import CategoryForm from "./components/CategoryForm";
import { CategoryPageError, CategoryPageSkeleton } from "./components/CategoryPageShell";

/** /categories/:id/edit – sửa thông tin + thuộc tính (trạng thái đổi ở trang riêng) */
export default function CategoryEditPage() {
  const { id } = useParams();
  const { data: category, isPending, error, refetch } = useCategory(id);

  return (
    <div className="space-y-5">
      <BackLink to={id ? PATHS.categoryDetail(id) : PATHS.categories}>
        {category ? category.name : "Danh mục"}
      </BackLink>

      {isPending ? (
        <CategoryPageSkeleton />
      ) : !category ? (
        <CategoryPageError error={error} onRetry={() => void refetch()} />
      ) : (
        <CategoryForm key={category.id} mode="edit" category={category} />
      )}
    </div>
  );
}
