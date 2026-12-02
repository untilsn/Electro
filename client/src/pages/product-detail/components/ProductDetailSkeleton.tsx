/** Khung chờ của trang chi tiết: ảnh vuông bên trái, thông tin bên phải, thanh tab bên dưới */
const ProductDetailSkeleton = () => (
  <div aria-busy="true" aria-label="Đang tải sản phẩm" className="container animate-pulse py-8 md:py-10">
    <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
      <div className="flex flex-col gap-3">
        <div className="aspect-square bg-gray-200" />
        <div className="flex gap-2">
          {[0, 1, 2, 3].map((index) => (
            <div key={index} className="size-16 bg-gray-200 sm:size-20" />
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-5">
        <div className="h-4 w-24 bg-gray-200" />
        <div className="h-8 w-4/5 bg-gray-200" />
        <div className="h-4 w-40 bg-gray-200" />
        <div className="h-10 w-56 bg-gray-200" />
        <div className="h-16 w-full bg-gray-200" />
        <div className="flex gap-2">
          {[0, 1, 2].map((index) => (
            <div key={index} className="h-10 w-20 rounded-full bg-gray-200" />
          ))}
        </div>
        <div className="h-10 w-72 rounded-full bg-gray-200" />
      </div>
    </div>

    <div className="mt-12 flex justify-center gap-4 border-b border-gray-300 pb-4">
      {[0, 1, 2].map((index) => (
        <div key={index} className="h-6 w-32 bg-gray-200" />
      ))}
    </div>
  </div>
);

export default ProductDetailSkeleton;
