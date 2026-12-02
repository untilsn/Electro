import { isRouteErrorResponse, Link, useRouteError } from "react-router-dom";

import { PATHS } from "@/routers/paths";

export default function RouteError() {
  const error = useRouteError();

  const message = isRouteErrorResponse(error)
    ? `${error.status} – ${error.statusText}`
    : error instanceof Error
      ? error.message
      : "Đã có lỗi không mong muốn xảy ra";

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-3xl font-bold text-gray-800">Rất tiếc, có lỗi xảy ra</h1>
      <p className="max-w-md font-light text-gray-500">{message}</p>
      <Link
        to={PATHS.home}
        className="bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
      >
        Về trang chủ
      </Link>
    </div>
  );
}
