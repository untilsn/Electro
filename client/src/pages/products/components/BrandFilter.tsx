import { useState } from "react";

import type { FilterBrand } from "@/types/shop";

import { FilterSkeleton } from "./CategoryFilter";
import FilterCheckbox from "./FilterCheckbox";
import FilterSection from "./FilterSection";

const VISIBLE_LIMIT = 6;

interface BrandFilterProps {
  brands: FilterBrand[] | undefined;
  selected: string[];
  onToggle: (slug: string) => void;
}

const BrandFilter = ({ brands, selected, onToggle }: BrandFilterProps) => {
  const [expanded, setExpanded] = useState(false);

  if (brands && brands.length === 0) return null;

  // Thương hiệu đang chọn luôn hiện, kể cả khi danh sách đang thu gọn
  const visible =
    expanded || !brands
      ? brands
      : brands.filter((brand, index) => index < VISIBLE_LIMIT || selected.includes(brand.slug));

  return (
    <FilterSection title="Thương hiệu">
      {visible ? (
        <div role="group" aria-label="Thương hiệu">
          {visible.map((brand) => (
            <FilterCheckbox
              key={brand.slug}
              label={brand.name}
              count={brand.count}
              checked={selected.includes(brand.slug)}
              onChange={() => onToggle(brand.slug)}
            />
          ))}

          {brands && brands.length > VISIBLE_LIMIT && (
            <button
              type="button"
              onClick={() => setExpanded((value) => !value)}
              className="mt-1 text-sm font-medium text-primary-dark hover:underline"
            >
              {expanded ? "Thu gọn" : `Xem thêm ${brands.length - VISIBLE_LIMIT} thương hiệu`}
            </button>
          )}
        </div>
      ) : (
        <FilterSkeleton rows={4} />
      )}
    </FilterSection>
  );
};

export default BrandFilter;
