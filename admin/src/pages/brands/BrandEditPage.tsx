import { useParams } from "react-router-dom";

import BackLink from "@/components/common/BackLink";
import { useBrand } from "@/hooks/useBrands";
import { PATHS } from "@/routers/paths";

import BrandForm from "./components/BrandForm";
import { BrandPageError, BrandPageSkeleton } from "./components/BrandPageShell";

/** /brands/:id/edit – sửa thông tin + logo (trạng thái đổi ở trang riêng) */
export default function BrandEditPage() {
  const { id } = useParams();
  const { data: brand, isPending, error, refetch } = useBrand(id);

  return (
    <div className="space-y-5">
      <BackLink to={id ? PATHS.brandDetail(id) : PATHS.brands}>
        {brand ? brand.name : "Thương hiệu"}
      </BackLink>

      {isPending ? (
        <BrandPageSkeleton />
      ) : !brand ? (
        <BrandPageError error={error} onRetry={() => void refetch()} />
      ) : (
        <BrandForm key={brand.id} mode="edit" brand={brand} />
      )}
    </div>
  );
}
