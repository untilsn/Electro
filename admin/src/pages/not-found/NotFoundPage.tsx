import { Link } from "react-router-dom";

import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { PATHS } from "@/routers/paths";

export default function NotFoundPage() {
  return (
    <Card className="flex min-h-96 flex-col items-center justify-center gap-4 text-center">
      <p className="text-6xl font-bold text-primary">404</p>
      <p className="text-muted-foreground">Trang bạn tìm không tồn tại.</p>
      <Link to={PATHS.dashboard} className={buttonVariants()}>
        Về tổng quan
      </Link>
    </Card>
  );
}
