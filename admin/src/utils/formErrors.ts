import { isAxiosError } from "axios";
import type { FieldValues, Path, UseFormSetError } from "react-hook-form";

const getServerErrors = (error: unknown): Record<string, string> => {
  if (!isAxiosError(error)) return {};
  const errors = (error.response?.data as { errors?: unknown } | undefined)?.errors;
  return errors && typeof errors === "object" ? (errors as Record<string, string>) : {};
};

/**
 * Gắn lỗi validate của server (`errors: { "specifications.ram": "..." }`) vào đúng ô nhập.
 * - `roots`: chỉ gắn những đường dẫn bắt đầu bằng các gốc này; bỏ trống = gắn tất cả.
 * - `applied`: có ít nhất một lỗi được gắn (lúc đó không cần toast thêm).
 * - `rest`: các lỗi không khớp ô nào (vd `variants.0.price`) để component tự hiển thị.
 */
export function applyServerErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  roots?: string[],
): { applied: boolean; rest: Record<string, string> } {
  const rest: Record<string, string> = {};
  let applied = false;

  for (const [path, message] of Object.entries(getServerErrors(error))) {
    const matched = !roots || roots.some((root) => path === root || path.startsWith(`${root}.`));
    if (matched) {
      setError(path as Path<T>, { type: "server", message });
      applied = true;
    } else {
      rest[path] = message;
    }
  }

  return { applied, rest };
}
