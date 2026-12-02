import { isAxiosError } from "axios";

interface ApiErrorBody {
  message?: string;
  detail?: string;
  title?: string;
  /** Lỗi validate theo từng field: { email: "Email không hợp lệ", ... } */
  errors?: Record<string, string>;
}

/** Lấy message dễ đọc từ lỗi API (hỗ trợ `message`, lỗi validate theo field và ProblemDetails) */
export function getErrorMessage(
  error: unknown,
  fallback = "Đã có lỗi xảy ra, vui lòng thử lại",
): string {
  if (isAxiosError(error)) {
    if (!error.response) return "Không thể kết nối tới máy chủ";

    const data = error.response.data as ApiErrorBody | undefined;
    const firstFieldError = data?.errors ? Object.values(data.errors)[0] : undefined;
    return firstFieldError ?? data?.message ?? data?.detail ?? data?.title ?? fallback;
  }

  if (error instanceof Error) return error.message;
  return fallback;
}
