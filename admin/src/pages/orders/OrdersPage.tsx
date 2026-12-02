import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  DotsThreeVertical,
  Eye,
  MagnifyingGlass,
  ShoppingBag,
  X,
} from "@phosphor-icons/react";
import { Link, useSearchParams } from "react-router-dom";

import { orderApi } from "@/api/orderApi";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import DataTable, {
  type DataTableColumn,
  type SortOrder,
} from "@/components/common/data-table/DataTable";
import TablePagination from "@/components/common/data-table/TablePagination";
import { EmptyState, ErrorState } from "@/components/common/EmptyState";
import ExportMenu, { type ExportScope } from "@/components/common/ExportMenu";
import ImageThumb from "@/components/common/ImageThumb";
import SearchInput from "@/components/common/SearchInput";
import StatusTabs from "@/components/common/StatusTabs";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Tooltip } from "@/components/ui/tooltip";
import {
  ORDER_ACTION_LABELS,
  ORDER_PAYMENT_FILTER_OPTIONS,
  ORDER_SORT_KEYS,
  ORDER_SORT_OPTIONS,
  ORDER_STATUS_FILTERS,
  ORDER_STATUS_META,
  ORDER_TRANSITIONS,
  PAYMENT_METHOD_SHORT_LABELS,
  PAYMENT_STATUS_META,
  parseOrderStatusFilter,
  type OrderStatusFilter,
} from "@/constants/orderConstant";
import { parsePageSize, parsePositiveInt } from "@/constants/tableConstant";
import { useOrders } from "@/hooks/useOrders";
import { PATHS } from "@/routers/paths";
import type {
  Order,
  OrderListParams,
  OrderSortBy,
  OrderStatus,
  PaymentStatus,
} from "@/types/order";
import type { ExportFormat } from "@/utils/exportData";
import { exportOrders } from "@/utils/exportOrders";
import { formatCurrency, formatDateTime } from "@/utils/format";

import { useOrderStatusActions } from "./hooks/useOrderStatusActions";

const DEFAULT_SORT: { sortBy: OrderSortBy; sortOrder: SortOrder } = {
  sortBy: "createdAt",
  sortOrder: "desc",
};

const FIRST_SORT_ORDER: Record<OrderSortBy, SortOrder> = { createdAt: "desc", total: "desc" };

const parsePaymentFilter = (value: string | null): PaymentStatus | undefined =>
  value === "paid" || value === "unpaid" ? value : undefined;

export default function OrdersPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  // ---- Bộ lọc / sắp xếp / phân trang: URL là nguồn dữ liệu duy nhất
  const page = parsePositiveInt(searchParams.get("page"), 1);
  const limit = parsePageSize(searchParams.get("limit"));
  const search = searchParams.get("q") ?? "";
  const statusFilter: OrderStatusFilter = parseOrderStatusFilter(searchParams.get("status"));
  const paymentStatus = parsePaymentFilter(searchParams.get("payment"));
  const sortByParam = searchParams.get("sortBy") ?? "";
  const sortBy = (
    ORDER_SORT_KEYS.has(sortByParam) ? sortByParam : DEFAULT_SORT.sortBy
  ) as OrderSortBy;
  const sortOrderParam = searchParams.get("sortOrder");
  const sortOrder: SortOrder =
    sortOrderParam === "asc" || sortOrderParam === "desc" ? sortOrderParam : DEFAULT_SORT.sortOrder;

  /** Ghi tham số mới vào URL; giá trị rỗng thì bỏ khỏi URL; đổi bộ lọc thì về trang 1 */
  const patchParams = useCallback(
    (patch: Record<string, string | number | undefined>, options?: { keepPage?: boolean }) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          for (const [key, value] of Object.entries(patch)) {
            if (value === undefined || value === "") next.delete(key);
            else next.set(key, String(value));
          }
          if (!options?.keepPage && !("page" in patch)) next.delete("page");
          if (next.get("page") === "1") next.delete("page");
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const handleSearch = useCallback((q: string) => patchParams({ q }), [patchParams]);

  const params: OrderListParams = useMemo(
    () => ({
      page,
      limit,
      search,
      status: statusFilter === "all" ? undefined : statusFilter,
      paymentStatus,
      sortBy,
      sortOrder,
    }),
    [page, limit, search, statusFilter, paymentStatus, sortBy, sortOrder],
  );

  const { data, isPending, isFetching, isError, error, refetch } = useOrders(params);
  const items = useMemo(() => data?.items ?? [], [data]);
  const pagination = data?.pagination;
  const summary = data?.summary;

  // Lọc / đổi trạng thái làm trang hiện tại hết dòng: lùi về trang cuối thực sự có dữ liệu
  useEffect(() => {
    if (pagination && pagination.totalPages > 0 && page > pagination.totalPages) {
      patchParams({ page: pagination.totalPages }, { keepPage: true });
    }
  }, [pagination, page, patchParams]);

  // ---- Đổi trạng thái nhanh ngay trên dòng
  const { changeStatus, isPending: isChanging } = useOrderStatusActions();
  const [cancelTarget, setCancelTarget] = useState<Order | null>(null);

  const handleTransition = (order: Order, next: OrderStatus) => {
    if (next === "cancelled") setCancelTarget(order);
    else void changeStatus(order, next).catch(() => undefined);
  };

  const handleExport = async (scope: ExportScope, format: ExportFormat) => {
    const rows =
      scope === "page"
        ? items
        : await orderApi.listAll({
            search,
            status: params.status,
            paymentStatus,
            sortBy,
            sortOrder,
          });
    if (rows.length === 0) return 0;

    await exportOrders(rows, format, scope === "page" ? "trang-hien-tai" : "tat-ca");
    return rows.length;
  };

  // ---- Sắp xếp
  const handleColumnSort = (key: string) => {
    const column = key as OrderSortBy;
    patchParams({
      sortBy: column,
      sortOrder:
        column === sortBy ? (sortOrder === "asc" ? "desc" : "asc") : FIRST_SORT_ORDER[column],
    });
  };

  const handleSortSelect = (value: string) => {
    const [by, order] = value.split(":");
    patchParams({ sortBy: by, sortOrder: order });
  };

  const hasFilters = search !== "" || statusFilter !== "all" || paymentStatus !== undefined;
  const clearFilters = () => patchParams({ q: undefined, status: undefined, payment: undefined });

  // ---- Cột bảng
  const columns: DataTableColumn<Order>[] = [
    {
      key: "code",
      header: "Mã đơn",
      className: "whitespace-nowrap",
      cell: (order) => (
        <Link
          to={PATHS.orderDetail(order.id)}
          className="rounded font-semibold outline-none hover:text-primary focus-visible:ring-[3px] focus-visible:ring-ring/40"
        >
          {order.code}
        </Link>
      ),
    },
    {
      key: "customer",
      header: "Khách hàng",
      cell: (order) => (
        <div className="min-w-0">
          <p className="max-w-44 truncate font-medium">{order.shippingAddress.name}</p>
          <p className="text-xs text-muted-foreground">{order.shippingAddress.phone}</p>
        </div>
      ),
    },
    {
      key: "items",
      header: "Sản phẩm",
      cell: (order) => {
        const [first] = order.items;
        const quantity = order.items.reduce((sum, item) => sum + item.quantity, 0);

        return (
          <div className="flex min-w-0 items-center gap-3">
            <ImageThumb src={first?.image} alt="" className="size-10 rounded-lg" />
            <div className="min-w-0">
              <p className="max-w-52 truncate text-sm">{first?.name}</p>
              <p className="text-xs text-muted-foreground">
                {order.items.length > 1 ? `và ${order.items.length - 1} sản phẩm khác · ` : ""}
                {quantity} cái
              </p>
            </div>
          </div>
        );
      },
    },
    {
      key: "total",
      header: "Tổng tiền",
      sortKey: "total",
      align: "right",
      className: "whitespace-nowrap font-semibold",
      cell: (order) => formatCurrency(order.total),
    },
    {
      key: "payment",
      header: "Thanh toán",
      cell: (order) => {
        const meta = PAYMENT_STATUS_META[order.paymentStatus];
        return (
          <div className="space-y-1">
            <Badge variant={meta.tone}>{meta.label}</Badge>
            <p className="text-xs text-muted-foreground">
              {PAYMENT_METHOD_SHORT_LABELS[order.paymentMethod]}
            </p>
          </div>
        );
      },
    },
    {
      key: "status",
      header: "Trạng thái",
      cell: (order) => {
        const meta = ORDER_STATUS_META[order.status];
        return (
          <Badge variant={meta.tone}>
            <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
            {meta.label}
          </Badge>
        );
      },
    },
    {
      key: "createdAt",
      header: "Ngày đặt",
      sortKey: "createdAt",
      className: "whitespace-nowrap",
      cell: (order) => formatDateTime(order.createdAt),
    },
    {
      key: "actions",
      header: <span className="sr-only">Thao tác</span>,
      align: "right",
      cell: (order) => {
        const transitions = ORDER_TRANSITIONS[order.status];

        return (
          <div className="flex items-center justify-end gap-1">
            <Tooltip content="Xem chi tiết" side="top">
              <Link
                to={PATHS.orderDetail(order.id)}
                aria-label={`Xem đơn ${order.code}`}
                className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
              >
                <Eye className="size-4.5" />
              </Link>
            </Tooltip>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label={`Thao tác với đơn ${order.code}`}
                  disabled={isChanging}
                >
                  <DotsThreeVertical className="size-5" weight="bold" />
                </Button>
              </DropdownMenuTrigger>

              <DropdownMenuContent className="min-w-56">
                <DropdownMenuItem asChild>
                  <Link to={PATHS.orderDetail(order.id)}>
                    <Eye /> Xem chi tiết
                  </Link>
                </DropdownMenuItem>

                {transitions.length > 0 && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuLabel>Chuyển trạng thái</DropdownMenuLabel>
                    {transitions.map((next) => (
                      <DropdownMenuItem
                        key={next}
                        danger={next === "cancelled"}
                        onSelect={() => handleTransition(order, next)}
                      >
                        {next === "cancelled" ? <X /> : <ArrowRight />}
                        {ORDER_ACTION_LABELS[next]}
                      </DropdownMenuItem>
                    ))}
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        );
      },
    },
  ];

  const emptyState = hasFilters ? (
    <EmptyState
      icon={MagnifyingGlass}
      title="Không tìm thấy đơn hàng phù hợp"
      description="Thử đổi từ khóa hoặc bỏ bớt bộ lọc."
      action={
        <Button variant="outline" onClick={clearFilters}>
          <X /> Xóa bộ lọc
        </Button>
      }
    />
  ) : (
    <EmptyState
      icon={ShoppingBag}
      title="Chưa có đơn hàng nào"
      description="Đơn hàng sẽ xuất hiện ở đây ngay khi khách hàng đặt mua."
    />
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <StatusTabs<OrderStatusFilter>
          value={statusFilter}
          filters={ORDER_STATUS_FILTERS}
          counts={summary}
          onChange={(next) => patchParams({ status: next === "all" ? undefined : next })}
        />
        <ExportMenu
          unit="đơn hàng"
          pageCount={items.length}
          selectedCount={0}
          total={pagination?.total ?? 0}
          onExport={handleExport}
        />
      </div>

      <Card className="overflow-hidden p-0">
        <div className="flex flex-wrap items-center gap-3 p-4 sm:p-5">
          <SearchInput
            value={search}
            onSearch={handleSearch}
            placeholder="Tìm theo mã đơn, tên hoặc SĐT người nhận…"
            aria-label="Tìm đơn hàng"
          />

          <Select
            className="w-48"
            value={paymentStatus ?? "all"}
            onValueChange={(value) => patchParams({ payment: value === "all" ? undefined : value })}
            options={ORDER_PAYMENT_FILTER_OPTIONS}
            aria-label="Lọc theo thanh toán"
          />

          <div className="flex items-center gap-2">
            <Label
              htmlFor="order-sort"
              className="hidden font-normal text-muted-foreground sm:inline"
            >
              Sắp xếp
            </Label>
            <Select
              id="order-sort"
              className="w-48"
              value={`${sortBy}:${sortOrder}`}
              onValueChange={handleSortSelect}
              options={ORDER_SORT_OPTIONS}
              aria-label="Sắp xếp đơn hàng"
            />
          </div>

          {hasFilters && (
            <Button variant="ghost" onClick={clearFilters}>
              <X /> Xóa bộ lọc
            </Button>
          )}
        </div>

        {isError && !data ? (
          <ErrorState
            title="Không tải được danh sách đơn hàng"
            error={error}
            onRetry={() => void refetch()}
          />
        ) : (
          <>
            <DataTable
              caption="Danh sách đơn hàng"
              columns={columns}
              rows={items}
              getRowId={(order) => order.id}
              loading={isPending}
              fetching={isFetching && !isPending}
              skeletonRows={limit}
              sortBy={sortBy}
              sortOrder={sortOrder}
              onSortChange={handleColumnSort}
              empty={emptyState}
              tableClassName="min-w-250"
            />

            {pagination && pagination.total > 0 && (
              <TablePagination
                page={pagination.page}
                pageSize={limit}
                total={pagination.total}
                totalPages={pagination.totalPages}
                disabled={isFetching}
                unit="đơn hàng"
                onPageChange={(next) => patchParams({ page: next }, { keepPage: true })}
                onPageSizeChange={(size) => patchParams({ limit: size })}
              />
            )}
          </>
        )}
      </Card>

      <ConfirmDialog
        open={cancelTarget !== null}
        onOpenChange={(open) => !open && setCancelTarget(null)}
        tone="danger"
        title={`Hủy đơn ${cancelTarget?.code ?? ""}?`}
        description="Sản phẩm sẽ được hoàn lại kho và mã giảm giá (nếu có) được trả về ví của khách. Không thể hoàn tác."
        confirmLabel="Hủy đơn hàng"
        cancelLabel="Giữ đơn"
        onConfirm={() => (cancelTarget ? changeStatus(cancelTarget, "cancelled") : undefined)}
      />
    </div>
  );
}
