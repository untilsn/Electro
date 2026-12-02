import type { CategoryItem, FilterCategory } from "@/types/shop";

import FilterCheckbox from "./FilterCheckbox";
import FilterSection from "./FilterSection";

interface CategoryFilterProps {
  categories: CategoryItem[] | undefined;
  counts: FilterCategory[] | undefined;
  selected: string | null;
  onSelect: (slug: string | null) => void;
}

/** Danh mục chỉ chọn được MỘT (thông số kỹ thuật phụ thuộc danh mục): tích ô khác thì chuyển danh mục, bỏ tích thì về "tất cả". */
const CategoryFilter = ({ categories, counts, selected, onSelect }: CategoryFilterProps) => (
  <FilterSection title="Danh mục">
    {categories ? (
      <div role="group" aria-label="Danh mục">
        {categories.map((category) => (
          <FilterCheckbox
            key={category.slug}
            label={category.name}
            count={counts?.find((item) => item.slug === category.slug)?.count}
            checked={selected === category.slug}
            onChange={(checked) => onSelect(checked ? category.slug : null)}
          />
        ))}
      </div>
    ) : (
      <FilterSkeleton rows={5} />
    )}
  </FilterSection>
);

export const FilterSkeleton = ({ rows }: { rows: number }) => (
  <div aria-hidden="true" className="flex animate-pulse flex-col gap-3 py-1">
    {Array.from({ length: rows }, (_, index) => (
      <div key={index} className="flex items-center gap-3">
        <div className="size-4 bg-gray-200" />
        <div className="h-3 flex-1 bg-gray-200" />
        <div className="h-4 w-8 bg-gray-200" />
      </div>
    ))}
  </div>
);

export default CategoryFilter;
