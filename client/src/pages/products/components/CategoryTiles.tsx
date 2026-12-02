import {
  HeadphonesIcon,
  KeyboardIcon,
  LaptopIcon,
  MouseIcon,
  PackageIcon,
  DeviceMobileIcon,
  type Icon as PhosphorIcon,
} from "@phosphor-icons/react";

import { cn } from "@/lib/utils";
import type { CategoryItem } from "@/types/shop";

/** Icon theo slug danh mục; danh mục mới chưa có icon sẽ dùng hộp hàng */
const CATEGORY_ICONS: Record<string, PhosphorIcon> = {
  laptop: LaptopIcon,
  smartphone: DeviceMobileIcon,
  keyboard: KeyboardIcon,
  mouse: MouseIcon,
  headphone: HeadphonesIcon,
};

interface CategoryTilesProps {
  categories: CategoryItem[] | undefined;
  selected: string | null;
  onSelect: (slug: string | null) => void;
}

/** "Danh mục phổ biến": bấm để chọn danh mục, bấm lại để bỏ chọn */
const CategoryTiles = ({ categories, selected, onSelect }: CategoryTilesProps) => (
  <section aria-label="Danh mục phổ biến">
    <h2 className="mb-4 text-lg font-semibold text-gray-800">Danh mục phổ biến</h2>

    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {categories
        ? categories.map((category) => {
            const Icon = CATEGORY_ICONS[category.slug] ?? PackageIcon;
            const active = selected === category.slug;

            return (
              <button
                key={category.slug}
                type="button"
                aria-pressed={active}
                onClick={() => onSelect(active ? null : category.slug)}
                className={cn(
                  "flex flex-col items-center gap-2 border bg-card px-3 py-4 text-sm font-medium text-gray-800 transition-colors outline-none hover:border-primary hover:bg-primary-light focus-visible:ring-[3px] focus-visible:ring-ring/50",
                  active ? "border-primary bg-primary-light" : "border-border",
                )}
              >
                <Icon className={cn("size-6", active ? "text-primary-dark" : "text-gray-600")} aria-hidden="true" />
                {category.name}
              </button>
            );
          })
        : Array.from({ length: 5 }, (_, index) => (
            <div key={index} aria-hidden="true" className="h-[86px] animate-pulse border border-border bg-gray-200" />
          ))}
    </div>
  </section>
);

export default CategoryTiles;
