import type { ProductFilters } from "@/types/shop";
import { formatCompactVnd, getPricePresets } from "@/utils/shop";

import { FilterSkeleton } from "./CategoryFilter";
import FilterCheckbox from "./FilterCheckbox";
import FilterSection from "./FilterSection";
import RangeInputs from "./RangeInputs";

interface PriceFilterProps {
  price: ProductFilters["price"] | undefined;
  loading: boolean;
  minPrice: number | null;
  maxPrice: number | null;
  onChange: (min: number | null, max: number | null) => void;
}

/** Mức giá gợi ý dạng ô tích (chọn một) + khoảng tùy chọn Từ – Đến */
const PriceFilter = ({ price, loading, minPrice, maxPrice, onChange }: PriceFilterProps) => {
  if (!loading && price === null) return null;

  const presets = getPricePresets(price ?? null);
  const toNumber = (value: string) => (value === "" ? null : Number(value));

  return (
    <FilterSection title="Khoảng giá">
      {loading ? (
        <FilterSkeleton rows={4} />
      ) : (
        <div className="flex flex-col gap-3">
          <div role="group" aria-label="Mức giá">
            {presets.map((preset) => {
              const checked = preset.min === minPrice && preset.max === maxPrice;
              return (
                <FilterCheckbox
                  key={preset.label}
                  label={preset.label}
                  checked={checked}
                  onChange={(next) => (next ? onChange(preset.min, preset.max) : onChange(null, null))}
                />
              );
            })}
          </div>

          {/* key: đặt lại ô nhập khi giá đổi từ nơi khác (ô tích, chip, xóa tất cả) */}
          <RangeInputs
            key={`${minPrice}-${maxPrice}`}
            min={minPrice === null ? "" : String(minPrice)}
            max={maxPrice === null ? "" : String(maxPrice)}
            minPlaceholder={price ? formatCompactVnd(price.min) : "Từ"}
            maxPlaceholder={price ? formatCompactVnd(price.max) : "Đến"}
            unit="₫"
            onApply={(min, max) => onChange(toNumber(min), toNumber(max))}
          />
        </div>
      )}
    </FilterSection>
  );
};

export default PriceFilter;
