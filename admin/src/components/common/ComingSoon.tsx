import type { Icon } from "@phosphor-icons/react";

import { Card } from "@/components/ui/card";

interface ComingSoonProps {
  icon: Icon;
  title: string;
  description?: string;
}

/** Khung tạm cho các trang chưa làm – thay bằng nội dung thật khi code trang đó */
export default function ComingSoon({ icon: Icon, title, description }: ComingSoonProps) {
  return (
    <Card className="flex min-h-96 flex-col items-center justify-center gap-4 text-center">
      <span className="flex size-16 items-center justify-center rounded-2xl bg-primary/15 text-primary">
        <Icon className="size-8" weight="duotone" />
      </span>
      <div className="space-y-1">
        <h2 className="text-xl font-semibold">{title}</h2>
        <p className="max-w-md text-sm text-muted-foreground">
          {description ?? "Trang này đang được xây dựng."}
        </p>
      </div>
    </Card>
  );
}
