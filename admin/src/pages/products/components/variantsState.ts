import { MAX_OPTIONS, MAX_VARIANTS } from "@/constants/productConstant";
import type { VariantInput } from "@/types/product";
import { isHttpUrl } from "@/utils/product";

export interface OptionDraft {
  id: string;
  name: string;
  values: string[];
}

export interface VariantRow {
  key: string;
  attributes: Record<string, string>;
  price: string;
  discountPercent: string;
  stock: string;
  sku: string;
}

export interface VariantsState {
  hasOptions: boolean;
  options: OptionDraft[];
  rows: VariantRow[];
}

export type RowField = "price" | "discountPercent" | "stock" | "sku";

export interface VariantsErrors {
  form?: string;
  rows: Record<number, Partial<Record<RowField, string>>>;
}

const MAX_GENERATED = 100; // chặn tạo quá nhiều dòng khi người dùng nhập nhiều giá trị

export const newId = () => Math.random().toString(36).slice(2, 10);

const blankRow = (attributes: Record<string, string>, from?: VariantRow): VariantRow => ({
  key: Object.entries(attributes)
    .map(([name, value]) => `${name}:${value}`)
    .join("|"),
  attributes,
  price: from?.price ?? "",
  discountPercent: from?.discountPercent ?? "0",
  stock: "0",
  sku: "",
});

export const emptyVariantsState = (): VariantsState => ({
  hasOptions: false,
  options: [],
  rows: [blankRow({})],
});

const usableOptions = (options: OptionDraft[]) => {
  const seen = new Set<string>();
  return options.filter((option) => {
    const name = option.name.trim();
    if (!name || option.values.length === 0 || seen.has(name.toLowerCase())) return false;
    seen.add(name.toLowerCase());
    return true;
  });
};

/** Số tổ hợp sẽ sinh ra từ các lựa chọn hiện tại */
export const countCombinations = (options: OptionDraft[]) => {
  const usable = usableOptions(options);
  return usable.length === 0
    ? 0
    : usable.reduce((total, option) => total * option.values.length, 1);
};

/** Sinh lại các dòng từ lựa chọn, giữ nguyên dữ liệu đã nhập của tổ hợp cũ */
export const buildRows = (options: OptionDraft[], previous: VariantRow[]): VariantRow[] => {
  const usable = usableOptions(options);
  if (usable.length === 0 || countCombinations(options) > MAX_GENERATED) return [];

  const old = new Map(previous.map((row) => [row.key, row]));
  const template = previous.find((row) => row.price !== "") ?? previous[0];

  let combos: Record<string, string>[] = [{}];
  for (const option of usable) {
    combos = combos.flatMap((combo) =>
      option.values.map((value) => ({ ...combo, [option.name.trim()]: value })),
    );
  }

  return combos.map((attributes) => {
    const row = blankRow(attributes, template);
    return old.get(row.key) ?? row;
  });
};

export const validateVariants = (state: VariantsState): VariantsErrors => {
  const errors: VariantsErrors = { rows: {} };

  if (state.hasOptions) {
    const names = state.options.map((option) => option.name.trim().toLowerCase());
    if (state.options.some((option) => !option.name.trim())) {
      errors.form = "Nhập tên cho tất cả lựa chọn (vd Màu sắc, Dung lượng).";
    } else if (new Set(names).size !== names.length) {
      errors.form = "Tên các lựa chọn không được trùng nhau.";
    } else if (state.options.some((option) => option.values.length === 0)) {
      errors.form = "Mỗi lựa chọn cần ít nhất 1 giá trị.";
    } else if (countCombinations(state.options) > MAX_VARIANTS) {
      errors.form = `Tối đa ${MAX_VARIANTS} phân loại, hiện có ${countCombinations(state.options)} tổ hợp. Hãy bớt giá trị.`;
    } else if (state.rows.length === 0) {
      errors.form = "Thêm ít nhất 1 lựa chọn và giá trị để tạo phân loại.";
    }
  }

  const skus = new Map<string, number>();

  state.rows.forEach((row, index) => {
    const rowErrors: Partial<Record<RowField, string>> = {};
    const price = Number(row.price);

    if (!/^\d+$/.test(row.price) || price < 1000 || price > 1_000_000_000) {
      rowErrors.price = "Giá từ 1.000đ";
    }
    if (!/^\d+$/.test(row.discountPercent) || Number(row.discountPercent) > 90) {
      rowErrors.discountPercent = "0 – 90";
    }
    if (!/^\d+$/.test(row.stock) || Number(row.stock) > 1_000_000) {
      rowErrors.stock = "Số nguyên ≥ 0";
    }

    const sku = row.sku.trim().toUpperCase();
    if (sku) {
      if (!/^[A-Z0-9][A-Z0-9-]*$/.test(sku)) rowErrors.sku = "Chữ, số, dấu -";
      else if (skus.has(sku)) rowErrors.sku = "SKU trùng";
      skus.set(sku, index);
    }

    if (Object.keys(rowErrors).length > 0) errors.rows[index] = rowErrors;
  });

  return errors;
};

export const hasVariantErrors = (errors: VariantsErrors) =>
  Boolean(errors.form) || Object.keys(errors.rows).length > 0;

export const toVariantInputs = (state: VariantsState): VariantInput[] =>
  state.rows.map((row) => ({
    attributes: row.attributes,
    price: Number(row.price),
    discountPercent: Number(row.discountPercent),
    stock: Number(row.stock),
    ...(row.sku.trim() && { sku: row.sku.trim().toUpperCase() }),
  }));

export const MAX_OPTIONS_COUNT = MAX_OPTIONS;

export const isValidImage = (value: string) => !value || isHttpUrl(value);
