import { useState } from "react";
import { Package } from "@phosphor-icons/react";

import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { ORDER_STATUS_META } from "@/constants/orderConstant";
import type { RecentOrder } from "@/types/dashboard";
import { formatCurrency, formatDate } from "@/utils/format";

/** Ảnh sản phẩm bo góc; không có ảnh hoặc ảnh lỗi thì dùng ô icon */
function ProductThumb({ src }: { src?: string | null }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!src || failedSrc === src) {
    return (
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
        <Package className="size-5" weight="duotone" />
      </span>
    );
  }

  return (
    <img
      src={src}
      alt=""
      loading="lazy"
      onError={() => setFailedSrc(src)}
      className="size-10 shrink-0 rounded-xl object-cover"
    />
  );
}

export default function RecentOrdersCard({ orders }: { orders: RecentOrder[] }) {
  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Đơn hàng gần đây</CardTitle>
      </CardHeader>

      {orders.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted-foreground">Chưa có đơn hàng nào</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border text-muted-foreground">
                <th className="pb-3 font-normal">Sản phẩm</th>
                <th className="hidden pb-3 font-normal 2xl:table-cell">Ngày đặt</th>
                <th className="pb-3 font-normal">Giá</th>
                <th className="pb-3 text-right font-normal">Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => {
                const status = ORDER_STATUS_META[order.status];
                return (
                  <tr key={order.id} className="border-b border-border/60 last:border-0">
                    <td className="py-4 pr-4">
                      <div className="flex items-center gap-3">
                        <ProductThumb src={order.image} />
                        <div className="min-w-0">
                          <p className="line-clamp-1 font-medium">{order.product}</p>
                          <p className="text-xs text-muted-foreground">
                            {order.code}
                            <span className="2xl:hidden"> · {formatDate(order.date)}</span>
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="hidden py-4 pr-4 text-muted-foreground 2xl:table-cell">
                      {formatDate(order.date)}
                    </td>
                    <td className="py-4 pr-4 font-medium">{formatCurrency(order.price)}</td>
                    <td className="py-4 text-right">
                      <Badge variant={status.tone}>{status.label}</Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
