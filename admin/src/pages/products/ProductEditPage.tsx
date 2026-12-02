import toast from "react-hot-toast";

import { useUpdateProduct } from "@/hooks/useProducts";
import { PATHS } from "@/routers/paths";

import ProductForm from "./components/ProductForm";
import { useProductContext } from "./productContext";

export default function ProductEditPage() {
  const { product } = useProductContext();
  const update = useUpdateProduct(product.id);

  return (
    <ProductForm
      mode="edit"
      initial={product}
      cancelTo={PATHS.productDetail(product.id)}
      onSubmit={async ({ product: values }) => {
        // Hiển thị / nổi bật được sửa ở tab "Trạng thái" nên không gửi ở đây
        const { isActive: _isActive, isHot: _isHot, ...info } = values;
        void _isActive;
        void _isHot;
        await update.mutateAsync(info);
        toast.success("Đã cập nhật thông tin sản phẩm");
        return PATHS.productDetail(product.id);
      }}
    />
  );
}
