import { cn } from "@/lib/utils";
import type { ProductVariantItem, VariantOption } from "@/types/shop";
import { isOptionSoldOut, type Selection } from "@/utils/variants";

interface VariantSelectorProps {
  options: VariantOption[];
  variants: ProductVariantItem[];
  selection: Selection;
  onSelect: (name: string, value: string) => void;
}

/** Bộ chọn phiên bản (Màu sắc, Dung lượng...): mỗi nhóm là một dãy radio, dùng được bằng phím mũi tên. */
const VariantSelector = ({ options, variants, selection, onSelect }: VariantSelectorProps) => (
  <div className="flex flex-col gap-4">
    {options.map((option) => (
      <fieldset key={option.name} className="m-0 min-w-0 border-0 p-0">
        <legend className="mb-2 text-sm text-gray-600">
          {option.name}: <span className="font-semibold text-gray-800">{selection[option.name]}</span>
        </legend>

        <div className="flex flex-wrap gap-2">
          {option.values.map((value) => {
            const checked = selection[option.name] === value;
            const soldOut = isOptionSoldOut(variants, selection, option.name, value);

            return (
              <label key={value} className="cursor-pointer">
                <input
                  type="radio"
                  name={`option-${option.name}`}
                  value={value}
                  checked={checked}
                  onChange={() => onSelect(option.name, value)}
                  className="peer sr-only"
                />
                <span
                  className={cn(
                    "inline-flex h-10 min-w-16 items-center justify-center rounded-full border border-border bg-white px-5 text-sm text-gray-800 transition-colors hover:border-primary peer-focus-visible:ring-[3px] peer-focus-visible:ring-ring/50",
                    checked && "border-primary bg-primary-light font-semibold",
                    soldOut && "text-gray-500 line-through decoration-gray-400",
                  )}
                >
                  {value}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>
    ))}
  </div>
);

export default VariantSelector;
