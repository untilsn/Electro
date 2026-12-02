/** Khung chờ giống ProductCard (ảnh vuông, 3 dòng chữ) */
const ProductCardSkeleton = () => (
  <div aria-hidden="true" className="animate-pulse border border-border bg-card">
    <div className="aspect-square bg-gray-200" />
    <div className="flex flex-col gap-2 p-4">
      <div className="h-3 w-1/3 bg-gray-200" />
      <div className="h-4 w-4/5 bg-gray-200" />
      <div className="h-4 w-1/2 bg-gray-200" />
      <div className="h-3 w-2/5 bg-gray-200" />
    </div>
  </div>
);

export default ProductCardSkeleton;
