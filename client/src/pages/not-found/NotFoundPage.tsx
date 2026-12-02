import { Link } from "react-router-dom";

import { PATHS } from "@/routers/paths";

export default function NotFoundPage() {
  return (
    <div className="container flex flex-col items-center gap-4 py-24 text-center">
      <p className="text-6xl font-bold text-primary">404</p>
      <h1 className="text-2xl font-bold text-gray-800">Không tìm thấy trang</h1>
      <p className="max-w-md font-light text-gray-500">
        Trang bạn đang tìm không tồn tại hoặc đã được chuyển đi nơi khác.
      </p>
      <Link
        to={PATHS.home}
        className="mt-2 bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
      >
        Về trang chủ
      </Link>
    </div>
  );
}
