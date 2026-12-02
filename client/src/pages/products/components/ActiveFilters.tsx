import { XIcon } from "@phosphor-icons/react";

import type { ProductFilters } from "@/types/shop";
import { formatPriceRange } from "@/utils/shop";
import type { ShopState } from "@/utils/shopParams";

import type { ShopActions } from "../hooks/useShopState";

interface Chip {
  id: string;
  label: string;
  onRemove: () => void;
}

/** Dựng danh sách chip từ trạng thái bộ lọc; tên thân thiện lấy từ dữ liệu sidebar (chưa tải xong thì tạm hiện giá trị thô). */
const buildChips = (state: ShopState, filters: ProductFilters | undefined, actions: ShopActions): Chip[] => {
  const chips: Chip[] = [];

  if (state.search) {
    chips.push({ id: "search", label: `Từ khóa: “${state.search}”`, onRemove: () => actions.setSearch("") });
  }

  for (const slug of state.brands) {
    const name = filters?.brands.find((brand) => brand.slug === slug)?.name ?? slug;
    chips.push({ id: `brand:${slug}`, label: name, onRemove: () => actions.toggleBrand(slug) });
  }

  if (state.minPrice !== null || state.maxPrice !== null) {
    chips.push({
      id: "price",
      label: `Giá: ${formatPriceRange(state.minPrice, state.maxPrice)}`,
      onRemove: () => actions.setPrice(null, null),
    });
  }

  for (const [key, values] of Object.entries(state.specs)) {
    const attribute = filters?.attributes.find((item) => item.key === key);
    for (const value of values) {
      const optionLabel =
        attribute?.ranges?.find((range) => range.id === value)?.label ??
        attribute?.options?.find((option) => String(option.value) === value)?.label ??
        value;
      chips.push({
        id: `spec:${key}:${value}`,
        label: `${attribute?.name ?? key}: ${optionLabel}`,
        onRemove: () => actions.toggleSpec(key, value),
      });
    }
  }

  for (const [key, range] of Object.entries(state.specRanges)) {
    const attribute = filters?.attributes.find((item) => item.key === key);
    const unit = attribute?.unit ? ` ${attribute.unit}` : "";
    const text =
      range.min && range.max ? `${range.min} – ${range.max}` : range.min ? `Từ ${range.min}` : `Đến ${range.max}`;
    chips.push({
      id: `range:${key}`,
      label: `${attribute?.name ?? key}: ${text}${unit}`,
      onRemove: () => actions.setSpecRange(key),
    });
  }

  return chips;
};

interface ActiveFiltersProps {
  state: ShopState;
  filters: ProductFilters | undefined;
  actions: ShopActions;
}

/** Các điều kiện đang lọc dưới dạng chip, bấm để bỏ từng điều kiện, hoặc "Xóa tất cả". */
const ActiveFilters = ({ state, filters, actions }: ActiveFiltersProps) => {
  const chips = buildChips(state, filters, actions);
  if (chips.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2" aria-label="Điều kiện đang lọc">
      {chips.map((chip) => (
        <button
          key={chip.id}
          type="button"
          onClick={chip.onRemove}
          aria-label={`Bỏ lọc ${chip.label}`}
          className="group inline-flex max-w-full items-center gap-1.5 rounded-full border border-border bg-gray-200 py-1 pr-2 pl-3 text-sm text-gray-800 transition-colors hover:border-primary hover:bg-primary-light"
        >
          <span className="truncate">{chip.label}</span>
          <XIcon className="size-3.5 shrink-0 text-gray-500 group-hover:text-gray-800" aria-hidden="true" />
        </button>
      ))}

      <button
        type="button"
        onClick={actions.clearAll}
        className="px-1 text-sm font-medium text-primary-dark hover:underline"
      >
        Xóa tất cả
      </button>
    </div>
  );
};

export default ActiveFilters;
