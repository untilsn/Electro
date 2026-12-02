import { ArrowCounterClockwise, Star } from "@phosphor-icons/react";

import SearchInput from "@/components/common/SearchInput";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { SORT_OPTIONS } from "@/constants/productConstant";
import { cn } from "@/lib/utils";
import type { Category } from "@/types/category";
import type { Brand } from "@/types/product";

import type { ListState } from "../hooks/useProductListParams";

const ALL = "all";

interface ProductsToolbarProps {
  state: ListState;
  categories: Category[];
  brands: Brand[];
  hasFilters: boolean;
  onChange: (patch: Partial<ListState>) => void;
  onReset: () => void;
}

export default function ProductsToolbar({
  state,
  categories,
  brands,
  hasFilters,
  onChange,
  onReset,
}: ProductsToolbarProps) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <SearchInput
        value={state.q}
        onSearch={(q) => onChange({ q })}
        placeholder="Tìm theo tên sản phẩm..."
        aria-label="Tìm sản phẩm"
      />

      <Select
        value={state.category || ALL}
        onValueChange={(value) => onChange({ category: value === ALL ? "" : value })}
        options={[
          { value: ALL, label: "Mọi danh mục" },
          ...categories.map((category) => ({ value: category.id, label: category.name })),
        ]}
        aria-label="Lọc theo danh mục"
        className="w-44"
      />

      <Select
        value={state.brand || ALL}
        onValueChange={(value) => onChange({ brand: value === ALL ? "" : value })}
        options={[
          { value: ALL, label: "Mọi thương hiệu" },
          ...brands.map((brand) => ({ value: brand.id, label: brand.name })),
        ]}
        aria-label="Lọc theo thương hiệu"
        className="w-44"
      />

      <Button
        variant="outline"
        size="lg"
        aria-pressed={state.hot}
        onClick={() => onChange({ hot: !state.hot })}
        className={cn(
          state.hot && "border-secondary/60 bg-secondary/15 text-secondary hover:bg-secondary/20",
        )}
      >
        <Star weight={state.hot ? "fill" : "regular"} />
        Nổi bật
      </Button>

      <Select
        value={state.sort}
        onValueChange={(value) => onChange({ sort: value })}
        options={SORT_OPTIONS.map(({ value, label }) => ({ value, label }))}
        aria-label="Sắp xếp"
        className="w-48"
      />

      {hasFilters && (
        <Button variant="ghost" size="lg" onClick={onReset}>
          <ArrowCounterClockwise />
          Đặt lại
        </Button>
      )}
    </div>
  );
}
