import { ArrowClockwise, WarningCircle } from "@phosphor-icons/react";
import { isRouteErrorResponse, Link, useNavigate, useRouteError } from "react-router-dom";

import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PATHS } from "@/routers/paths";

/** Lỗi tải file của trang (lazy import): thường do mất mạng hoặc vừa có bản build mới */
const CHUNK_ERROR_PATTERN =
  /dynamically imported module|Importing a module script failed|Unable to preload|ChunkLoadError/i;

const describeError = (error: unknown) => {
  if (isRouteErrorResponse(error)) {
    return {
      title: error.status === 404 ? "Không tìm thấy trang" : "Rất tiếc, có lỗi xảy ra",
      message: `${error.status} – ${error.statusText}`,
      reload: false,
    };
  }

  const message = error instanceof Error ? error.message : "";
  if (CHUNK_ERROR_PATTERN.test(message)) {
    return {
      title: "Không tải được trang này",
      message:
        "Kết nối mạng không ổn định hoặc trang quản trị vừa được cập nhật. Hãy tải lại trang.",
      reload: true,
    };
  }

  return {
    title: "Rất tiếc, có lỗi xảy ra",
    message: message || "Đã có lỗi không mong muốn xảy ra",
    reload: false,
  };
};

/** Lỗi ở cấp cao nhất (ngoài layout): chiếm toàn màn hình */
export default function RouteError() {
  const { title, message, reload } = describeError(useRouteError());

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-4 text-center">
      <h1 className="text-3xl font-bold">{title}</h1>
      <p className="max-w-md text-muted-foreground">{message}</p>
      {reload ? (
        <Button size="lg" onClick={() => window.location.reload()}>
          Tải lại trang
        </Button>
      ) : (
        <a href={PATHS.dashboard} className={buttonVariants({ size: "lg" })}>
          Về trang tổng quan
        </a>
      )}
    </div>
  );
}

/**
 * Lỗi ở một trang con: chỉ thay phần nội dung, giữ nguyên thanh bên và header
 * để admin vẫn bấm sang trang khác được (lỗi tự được xóa khi chuyển route).
 */
export function RouteErrorInline() {
  const navigate = useNavigate();
  const { title, message, reload } = describeError(useRouteError());

  return (
    <Card className="mx-auto mt-6 flex max-w-xl flex-col items-center gap-4 py-14 text-center">
      <WarningCircle className="size-12 text-warning" weight="duotone" />
      <div className="space-y-1.5">
        <h2 className="text-xl font-semibold">{title}</h2>
        <p className="max-w-md text-sm text-muted-foreground">{message}</p>
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <Button onClick={() => (reload ? window.location.reload() : navigate(0))}>
          <ArrowClockwise className="size-4" /> {reload ? "Tải lại trang" : "Thử lại"}
        </Button>
        <Link to={PATHS.dashboard} className={buttonVariants({ variant: "outline" })}>
          Về tổng quan
        </Link>
      </div>
    </Card>
  );
}
