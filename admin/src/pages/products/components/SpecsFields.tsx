import { Info } from "@phosphor-icons/react";

import Field from "@/components/common/Field";
import SwitchField from "@/components/common/SwitchField";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type { CategoryAttribute } from "@/types/category";
import type { SpecFormValues } from "@/utils/specs";

interface SpecsFieldsProps {
  attributes: CategoryAttribute[];
  value: SpecFormValues;
  onChange: (value: SpecFormValues) => void;
  errors?: Record<string, string>;
}

/** Form thông số kỹ thuật dựng tự động theo thuộc tính của danh mục đã chọn */
export default function SpecsFields({
  attributes,
  value,
  onChange,
  errors = {},
}: SpecsFieldsProps) {
  if (attributes.length === 0) {
    return (
      <p className="flex items-center gap-2 rounded-2xl bg-muted/60 px-4 py-3 text-sm text-muted-foreground">
        <Info className="size-4 shrink-0" />
        Danh mục này chưa khai báo thông số kỹ thuật.
      </p>
    );
  }

  const set = (key: string, next: string | boolean) => onChange({ ...value, [key]: next });

  return (
    <div className="grid gap-x-5 gap-y-4 sm:grid-cols-2">
      {attributes.map((attr) => {
        const id = `spec-${attr.key}`;
        const current = value[attr.key];
        const error = errors[attr.key];

        if (attr.type === "boolean") {
          return (
            <SwitchField
              key={attr.key}
              variant="card"
              title={attr.required ? `${attr.name} *` : attr.name}
              checked={current === true}
              onCheckedChange={(checked) => set(attr.key, checked)}
              className="sm:mt-6"
            />
          );
        }

        return (
          <Field
            key={attr.key}
            label={attr.name}
            htmlFor={id}
            required={attr.required}
            error={error}
          >
            {attr.type === "select" ? (
              <Select
                id={id}
                value={typeof current === "string" ? current : ""}
                onValueChange={(next) => set(attr.key, next)}
                options={(attr.options ?? []).map((option) => ({ value: option, label: option }))}
                placeholder={`Chọn ${attr.name.toLowerCase()}`}
                invalid={Boolean(error)}
              />
            ) : (
              <div className="relative">
                <Input
                  id={id}
                  value={typeof current === "string" ? current : ""}
                  inputMode={attr.type === "number" ? "decimal" : undefined}
                  onChange={(event) => set(attr.key, event.target.value)}
                  aria-invalid={error ? true : undefined}
                  className={attr.unit ? "pr-14" : undefined}
                />
                {attr.unit && (
                  <span className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-sm text-muted-foreground">
                    {attr.unit}
                  </span>
                )}
              </div>
            )}
          </Field>
        );
      })}
    </div>
  );
}
