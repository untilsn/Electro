import toast from "react-hot-toast";

import BackLink from "@/components/common/BackLink";
import { useCreateProduct } from "@/hooks/useProducts";
import { PATHS } from "@/routers/paths";

import ProductForm from "./components/ProductForm";

export default function ProductCreatePage() {
  const create = useCreateProduct();

  return (
    <div className="space-y-5">
      <BackLink to={PATHS.products}>Danh sách sản phẩm</BackLink>

      <ProductForm
        mode="create"
        cancelTo={PATHS.products}
        onSubmit={async ({ product, variants }) => {
          const created = await create.mutateAsync({ ...product, variants });
          toast.success("Đã tạo sản phẩm mới");
          return PATHS.productDetail(created.id);
        }}
      />
    </div>
  );
}
