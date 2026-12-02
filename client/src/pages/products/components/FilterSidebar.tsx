import type { CategoryItem, ProductFilters } from "@/types/shop";
import type { ShopState } from "@/utils/shopParams";

import type { ShopActions } from "../hooks/useShopState";
import BrandFilter from "./BrandFilter";
import CategoryFilter from "./CategoryFilter";
import PriceFilter from "./PriceFilter";
import SpecFilters from "./SpecFilters";

interface FilterSidebarProps {
  state: ShopState;
  actions: ShopActions;
  activeCount: number;
  categories: CategoryItem[] | undefined;
  /** Dữ liệu bộ lọc của danh mục đang chọn; undefined khi đang tải */
  filters: ProductFilters | undefined;
  filtersLoading: boolean;
}

/** Sidebar: Danh mục, Thương hiệu, Khoảng giá, Thông số kỹ thuật (theo danh mục) */
const FilterSidebar = ({ state, actions, activeCount, categories, filters, filtersLoading }: FilterSidebarProps) => (
  <div>
    <div className="flex items-center justify-between border-b border-border pb-3">
      <h2 className="text-sm font-light text-gray-500">Bộ lọc:</h2>
      {activeCount > 0 && (
        <button
          type="button"
          onClick={actions.clearAll}
          className="text-sm font-medium text-primary-dark hover:underline"
        >
          Xóa tất cả
        </button>
      )}
    </div>

    <CategoryFilter
      categories={categories}
      counts={filters?.categories}
      selected={state.category}
      onSelect={actions.setCategory}
    />

    <BrandFilter brands={filters?.brands} selected={state.brands} onToggle={actions.toggleBrand} />

    <PriceFilter
      price={filters?.price}
      loading={filtersLoading}
      minPrice={state.minPrice}
      maxPrice={state.maxPrice}
      onChange={actions.setPrice}
    />

    <SpecFilters
      hasCategory={state.category !== null}
      attributes={filters?.attributes}
      loading={filtersLoading}
      specs={state.specs}
      specRanges={state.specRanges}
      onToggle={actions.toggleSpec}
      onRange={actions.setSpecRange}
    />
  </div>
);

export default FilterSidebar;
