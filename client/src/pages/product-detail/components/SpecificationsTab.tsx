import { formatSpecValue } from "@/utils/shop";
import type { ProductDetail } from "@/types/shop";

/** Tab "Thông số kỹ thuật": mô tả sản phẩm + bảng thông số theo danh mục */
const SpecificationsTab = ({ product }: { product: ProductDetail }) => {
  const rows = [
    { key: "brand", name: "Thương hiệu", value: product.brand.name },
    { key: "category", name: "Danh mục", value: product.category.name },
    ...product.specificationList.map((spec) => ({
      key: spec.key,
      name: spec.name,
      value: String(formatSpecValue(spec)),
    })),
  ];

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
      {product.description && (
        <section aria-labelledby="product-description">
          <h2 id="product-description" className="mb-3 text-lg font-semibold text-gray-800">
            Mô tả sản phẩm
          </h2>
          <p className="leading-7 font-light whitespace-pre-line text-gray-600">{product.description}</p>
        </section>
      )}

      <section aria-labelledby="product-specs" className={product.description ? undefined : "lg:col-span-2"}>
        <h2 id="product-specs" className="mb-3 text-lg font-semibold text-gray-800">
          Thông số kỹ thuật
        </h2>

        {product.specificationList.length === 0 ? (
          <p className="font-light text-gray-500">Sản phẩm này chưa có thông số kỹ thuật.</p>
        ) : null}

        <dl className="border border-border">
          {rows.map((row, index) => (
            <div
              key={row.key}
              className={`grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 px-4 py-3 text-sm ${index % 2 === 0 ? "bg-gray-100" : "bg-white"}`}
            >
              <dt className="font-medium text-gray-800">{row.name}</dt>
              <dd className="font-light text-gray-600">{row.value}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
};

export default SpecificationsTab;
