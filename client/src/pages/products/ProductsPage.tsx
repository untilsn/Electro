import { useEffect, useRef, useState } from "react";

import AppBreadcrumb from "@/components/common/AppBreadcrumb";
import PageHeader from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import Pagination from "@/components/common/Pagination";
import { PATHS } from "@/routers/paths";
import { isNotFoundError } from "@/utils/httpError";
import { Link } from "react-router-dom";

import ActiveFilters from "./components/ActiveFilters";
import CategoryTiles from "./components/CategoryTiles";
import FilterDrawer from "./components/FilterDrawer";
import FilterSidebar from "./components/FilterSidebar";
import ProductGrid, { type GridColumns } from "./components/ProductGrid";
import SearchBox from "./components/SearchBox";
import ShopToolbar from "./components/ShopToolbar";
import {
  useCategoriesQuery,
  useFiltersQuery,
  useProductsQuery,
} from "./hooks/useShopData";
import { useShopState } from "./hooks/useShopState";

/**
 * Trang Shop. Toàn bộ bộ lọc nằm trên URL (xem utils/shopParams.ts); trang chỉ đọc URL
 * rồi gọi 3 truy vấn độc lập, chạy song song ngay khi vào trang:
 *  - danh mục      : ô danh mục phía trên + sidebar (cache lâu)
 *  - bộ lọc        : thương hiệu / giá / thông số + số lượng, theo danh mục đang chọn
 *  - sản phẩm      : danh sách theo toàn bộ bộ lọc, giữ kết quả cũ trong lúc tải mới
 */
const ProductsPage = () => {
  const { state, activeCount, actions } = useShopState();
  const [columns, setColumns] = useState<GridColumns>(3);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const gridTopRef = useRef<HTMLDivElement>(null);

  const categoriesQuery = useCategoriesQuery();
  const filtersQuery = useFiltersQuery(state.category);
  const productsQuery = useProductsQuery(state);

  const categories = categoriesQuery.data;
  const filters = filtersQuery.data;
  const products = productsQuery.data?.data;
  const pagination = productsQuery.data?.pagination;

  const categoryName = categories?.find((category) => category.slug === state.category)?.name;
  const categoryNotFound =
    state.category !== null &&
    (isNotFoundError(filtersQuery.error) || isNotFoundError(productsQuery.error));

  // Chuyển trang: cuộn về đầu danh sách (không cuộn lần vào trang đầu tiên)
  const previousPage = useRef(state.page);
  useEffect(() => {
    if (previousPage.current === state.page) return;
    previousPage.current = state.page;
    gridTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [state.page]);

  // URL có page vượt quá tổng số trang (vd sau khi lọc ít đi): về trang cuối
  const totalPages = pagination?.totalPages ?? 0;
  const pageOverflow = !productsQuery.isPlaceholderData && totalPages >= 1 && state.page > totalPages;
  useEffect(() => {
    if (pageOverflow) actions.replacePage(totalPages);
  }, [pageOverflow, totalPages, actions]);

  const breadcrumbs = [
    { label: "Trang chủ", to: PATHS.home },
    { label: "Cửa hàng", to: PATHS.shop },
    ...(state.category ? [{ label: categoryName ?? state.category }] : []),
  ];

  const sidebar = (
    <FilterSidebar
      state={state}
      actions={actions}
      activeCount={activeCount}
      categories={categories}
      filters={filters}
      filtersLoading={filtersQuery.isPending}
    />
  );

  return (
    <>
      <PageHeader title="Cửa hàng" subtitle="Tìm kiếm những sản phẩm công nghệ phù hợp với bạn." />
      <AppBreadcrumb items={breadcrumbs} />

      <div className="container py-8">
        {categoryNotFound ? (
          <div className="flex flex-col items-center gap-3 py-20 text-center">
            <p className="text-xl font-semibold text-gray-800">Danh mục không tồn tại</p>
            <p className="font-light text-gray-500">Danh mục bạn tìm có thể đã bị ẩn hoặc đổi tên.</p>
            <Button asChild className="mt-2 rounded-full px-6">
              <Link to={PATHS.shop}>Xem tất cả sản phẩm</Link>
            </Button>
          </div>
        ) : (
          <>
            <div className="flex flex-col gap-8">
              {/* key: đặt lại ô nhập khi từ khóa đổi từ nơi khác (chip, xóa tất cả, ô tìm ở header) */}
              <SearchBox key={state.search} value={state.search} onSearch={actions.setSearch} />
              <CategoryTiles
                categories={categories}
                selected={state.category}
                onSelect={actions.setCategory}
              />
            </div>

            <div className="mt-8 grid gap-8 border-t border-border pt-8 lg:grid-cols-[260px_minmax(0,1fr)]">
              <aside aria-label="Bộ lọc sản phẩm" className="hidden lg:block">
                {sidebar}
              </aside>

              <div ref={gridTopRef} className="flex min-w-0 scroll-mt-28 flex-col gap-5">
                <h2 className="text-xl font-semibold text-gray-800">{categoryName ?? "Tất cả sản phẩm"}</h2>

                <ShopToolbar
                  pagination={pagination}
                  shownCount={products?.length ?? 0}
                  sort={state.sort}
                  onSortChange={actions.setSort}
                  columns={columns}
                  onColumnsChange={setColumns}
                  activeCount={activeCount}
                  onOpenFilters={() => setDrawerOpen(true)}
                />

                <ActiveFilters state={state} filters={filters} actions={actions} />

                {productsQuery.isError && !products ? (
                  <div className="flex flex-col items-center gap-3 border border-dashed border-border px-4 py-16 text-center">
                    <p className="text-lg font-semibold text-gray-800">Không tải được sản phẩm</p>
                    <p className="text-sm font-light text-gray-500">Kiểm tra kết nối rồi thử lại.</p>
                    <Button onClick={() => productsQuery.refetch()} className="mt-2 rounded-full px-6">
                      Thử lại
                    </Button>
                  </div>
                ) : (
                  <ProductGrid
                    products={products}
                    columns={columns}
                    loading={productsQuery.isPending}
                    refreshing={productsQuery.isPlaceholderData}
                    hasFilters={activeCount > 0}
                    onClearFilters={actions.clearAll}
                  />
                )}

                {pagination && (
                  <div className="mt-4">
                    <Pagination
                      page={pagination.page}
                      totalPages={pagination.totalPages}
                      onChange={actions.setPage}
                    />
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>

      <FilterDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        applyLabel={pagination ? `Xem ${pagination.total} sản phẩm` : "Xem sản phẩm"}
      >
        {sidebar}
      </FilterDrawer>
    </>
  );
};

export default ProductsPage;
