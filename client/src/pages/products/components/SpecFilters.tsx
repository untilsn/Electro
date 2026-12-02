import { useState } from "react";

import type { SpecFilter } from "@/types/shop";
import type { ShopState } from "@/utils/shopParams";

import { FilterSkeleton } from "./CategoryFilter";
import FilterCheckbox from "./FilterCheckbox";
import FilterSection from "./FilterSection";
import RangeInputs from "./RangeInputs";

const VISIBLE_LIMIT = 6;

interface SpecFiltersProps {
  /** Chưa chọn danh mục -> chưa có thông số để lọc */
  hasCategory: boolean;
  attributes: SpecFilter[] | undefined;
  loading: boolean;
  specs: ShopState["specs"];
  specRanges: ShopState["specRanges"];
  onToggle: (key: string, value: string) => void;
  onRange: (key: string, min?: string, max?: string) => void;
}

/** Danh sách ô tích của một thuộc tính (select / text / boolean / khoảng số khai báo sẵn) */
const OptionList = ({
  attribute,
  selected,
  onToggle,
}: {
  attribute: SpecFilter;
  selected: string[];
  onToggle: (value: string) => void;
}) => {
  const [expanded, setExpanded] = useState(false);

  // Mỗi mục: giá trị đưa lên URL + nhãn + số lượng
  const items =
    attribute.ranges?.map((range) => ({ value: range.id, label: range.label, count: range.count })) ??
    attribute.options?.map((option) => ({
      value: String(option.value),
      label: option.label ?? String(option.value),
      count: option.count,
    })) ??
    [];

  const visible = expanded ? items : items.filter((item, index) => index < VISIBLE_LIMIT || selected.includes(item.value));

  return (
    <div role="group" aria-label={attribute.name}>
      {visible.map((item) => {
        const checked = selected.includes(item.value);
        return (
          <FilterCheckbox
            key={item.value}
            label={item.label}
            count={item.count}
            checked={checked}
            // Khoảng không còn sản phẩm thì khóa, trừ khi đang được chọn (để bỏ chọn được)
            disabled={item.count === 0 && !checked}
            onChange={() => onToggle(item.value)}
          />
        );
      })}

      {items.length > VISIBLE_LIMIT && (
        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          className="mt-1 text-sm font-medium text-primary-dark hover:underline"
        >
          {expanded ? "Thu gọn" : `Xem thêm ${items.length - VISIBLE_LIMIT}`}
        </button>
      )}
    </div>
  );
};

const SpecFilters = ({ hasCategory, attributes, loading, specs, specRanges, onToggle, onRange }: SpecFiltersProps) => (
  <FilterSection title="Thông số kỹ thuật">
    {!hasCategory ? (
      <p className="text-sm font-light text-gray-500">Chọn danh mục để xem các thông số kỹ thuật.</p>
    ) : loading ? (
      <FilterSkeleton rows={6} />
    ) : !attributes?.length ? (
      <p className="text-sm font-light text-gray-500">Danh mục này chưa có thông số để lọc.</p>
    ) : (
      <div className="flex flex-col divide-y divide-border">
        {attributes.map((attribute) => {
          const hasRanges = attribute.filterType === "range" && !attribute.ranges?.length;
          const custom = specRanges[attribute.key];

          return (
            <FilterSection
              key={attribute.key}
              small
              title={attribute.unit && hasRanges ? `${attribute.name} (${attribute.unit})` : attribute.name}
            >
              {hasRanges ? (
                // Thuộc tính số không khai báo sẵn khoảng: cho nhập Từ – Đến
                <RangeInputs
                  key={`${custom?.min ?? ""}-${custom?.max ?? ""}`}
                  min={custom?.min ?? ""}
                  max={custom?.max ?? ""}
                  minPlaceholder={attribute.range ? String(attribute.range.min) : undefined}
                  maxPlaceholder={attribute.range ? String(attribute.range.max) : undefined}
                  unit={attribute.unit}
                  onApply={(min, max) => onRange(attribute.key, min || undefined, max || undefined)}
                />
              ) : (
                <OptionList
                  attribute={attribute}
                  selected={specs[attribute.key] ?? []}
                  onToggle={(value) => onToggle(attribute.key, value)}
                />
              )}
            </FilterSection>
          );
        })}
      </div>
    )}
  </FilterSection>
);

export default SpecFilters;
