import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CheckCircle,
  Copy,
  DotsThreeVertical,
  MagnifyingGlass,
  PencilSimple,
  Plus,
  Power,
  Prohibit,
  Ticket,
  X,
} from "@phosphor-icons/react";
import { formatDistanceToNowStrict } from "date-fns";
import { vi } from "date-fns/locale";
import toast from "react-hot-toast";
import { Link, useSearchParams } from "react-router-dom";

import { couponApi } from "@/api/couponApi";
import BulkActionBar from "@/components/common/BulkActionBar";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import DataTable, {
  type DataTableColumn,
  type SortOrder,
} from "@/components/common/data-table/DataTable";
import TablePagination from "@/components/common/data-table/TablePagination";
import { EmptyState, ErrorState } from "@/components/common/EmptyState";
import ExportMenu, { type ExportScope } from "@/components/common/ExportMenu";
import SearchInput from "@/components/common/SearchInput";
import StatusTabs from "@/components/common/StatusTabs";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Tooltip } from "@/components/ui/tooltip";
import {
  CAMPAIGN_META,
  CAMPAIGN_OPTIONS,
  COUPON_STATE_META,
  COUPON_STATUS_FILTERS,
  getCouponState,
} from "@/constants/couponConstant";
import {
  parsePageSize,
  parsePositiveInt,
  parseStatusFilter,
  statusToIsActive,
  type StatusFilter,
} from "@/constants/tableConstant";
import { useBulkCouponStatus, useCoupons, useSetCouponStatus } from "@/hooks/useCoupons";
import { cn } from "@/lib/utils";
import { PATHS } from "@/routers/paths";
import {
  COUPON_CAMPAIGNS,
  type Coupon,
  type CouponCampaign,
  type CouponListParams,
  type CouponSortBy,
} from "@/types/coupon";
import { reportBulk } from "@/utils/bulk";
import { getErrorMessage } from "@/utils/error";
import type { ExportFormat } from "@/utils/exportData";
import { exportCoupons } from "@/utils/exportCoupons";
import { formatCurrency, formatDate, formatNumber } from "@/utils/format";

const DEFAULT_SORT: { sortBy: CouponSortBy; sortOrder: SortOrder } = {
  sortBy: "createdAt",
  sortOrder: "desc",
};

const SORT_OPTIONS: { value: string; label: string }[] = [
  { value: "createdAt:desc", label: "Mới tạo nhất" },
  { value: "createdAt:asc", label: "Tạo lâu nhất" },
  { value: "code:asc", label: "Mã A → Z" },
  { value: "code:desc", label: "Mã Z → A" },
  { value: "discountValue:desc", label: "Giảm nhiều nhất" },
  { value: "discountValue:asc", label: "Giảm ít nhất" },
  { value: "usedCount:desc", label: "Dùng nhiều nhất" },
  { value: "usedCount:asc", label: "Dùng ít nhất" },
  { value: "isActive:desc", label: "Đang bật trước" },
  { value: "isActive:asc", label: "Đã tắt trước" },
];

const SORT_KEYS = new Set<string>([
  "createdAt",
  "code",
  "campaignType",
  "discountValue",
  "minOrderValue",
  "usedCount",
  "isActive",
]);

/** Bấm tiêu đề cột lần đầu: hướng mặc định hợp lý theo từng cột (số / ngày / trạng thái: lớn, mới trước) */
const FIRST_SORT_ORDER: Record<CouponSortBy, SortOrder> = {
  createdAt: "desc",
  code: "asc",
  campaignType: "asc",
  discountValue: "desc",
  minOrderValue: "desc",
  usedCount: "desc",
  isActive: "desc",
};

const CAMPAIGN_FILTER_OPTIONS = [
  { value: "all", label: "Tất cả chương trình" },
  ...CAMPAIGN_OPTIONS,
];

const EMPTY_SET: ReadonlySet<string> = new Set();

/** Dòng phụ dưới thời hạn: còn bao lâu nữa hết / bắt đầu */
const timeHint = (coupon: Coupon) => {
  const state = getCouponState(coupon);
  if (state === "running" && coupon.endAt) {
    return `Còn ${formatDistanceToNowStrict(new Date(coupon.endAt), { locale: vi })}`;
  }
  if (state === "upcoming" && coupon.startAt) {
    return `Bắt đầu sau ${formatDistanceToNowStrict(new Date(coupon.startAt), { locale: vi })}`;
  }
  return null;
};

const validityText = (coupon: Coupon) => {
  if (coupon.startAt && coupon.endAt) {
    return `${formatDate(coupon.startAt)} – ${formatDate(coupon.endAt)}`;
  }
  if (coupon.endAt) return `Đến ${formatDate(coupon.endAt)}`;
  if (coupon.startAt) return `Từ ${formatDate(coupon.startAt)}`;
  return "Không giới hạn thời gian";
};

export default function CouponsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  // ---- Bộ lọc / sắp xếp / phân trang: URL là nguồn dữ liệu duy nhất (reload, chia sẻ link vẫn giữ nguyên)
  const page = parsePositiveInt(searchParams.get("page"), 1);
  const limit = parsePageSize(searchParams.get("limit"));
  const search = searchParams.get("q") ?? "";
  const status: StatusFilter = parseStatusFilter(searchParams.get("status"));
  const campaignParam = searchParams.get("campaign") ?? "";
  const campaignType = (COUPON_CAMPAIGNS as readonly string[]).includes(campaignParam)
    ? (campaignParam as CouponCampaign)
    : undefined;
  const sortByParam = searchParams.get("sortBy") ?? "";
  const sortBy = (SORT_KEYS.has(sortByParam) ? sortByParam : DEFAULT_SORT.sortBy) as CouponSortBy;
  const sortOrderParam = searchParams.get("sortOrder");
  const sortOrder: SortOrder =
    sortOrderParam === "desc" || sortOrderParam === "asc" ? sortOrderParam : DEFAULT_SORT.sortOrder;

  /** Ghi các tham số mới vào URL; giá trị mặc định / rỗng thì bỏ khỏi URL cho gọn */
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

  const params: CouponListParams = useMemo(
    () => ({
      page,
      limit,
      search,
      isActive: statusToIsActive(status),
      campaignType,
      sortBy,
      sortOrder,
    }),
    [page, limit, search, status, campaignType, sortBy, sortOrder],
  );

  const { data, isPending, isFetching, isError, error, refetch } = useCoupons(params);
  const items = useMemo(() => data?.items ?? [], [data]);
  const pagination = data?.pagination;
  const summary = data?.summary;

  // Tắt / lọc hết ở trang cuối -> trang đó không còn dòng nào: lùi về trang cuối thực sự có dữ liệu
  useEffect(() => {
    if (pagination && pagination.totalPages > 0 && page > pagination.totalPages) {
      patchParams({ page: pagination.totalPages }, { keepPage: true });
    }
  }, [pagination, page, patchParams]);

  // ---- Chọn dòng: lưu kèm "phạm vi" (bộ lọc + trang). Đổi phạm vi thì lựa chọn cũ tự vô hiệu
  const scopeKey = JSON.stringify(params);
  const [selection, setSelection] = useState<{ scope: string; ids: ReadonlySet<string> }>({
    scope: scopeKey,
    ids: EMPTY_SET,
  });
  const selectedIds = selection.scope === scopeKey ? selection.ids : EMPTY_SET;
  const setSelectedIds = (ids: Set<string>) => setSelection({ scope: scopeKey, ids });
  const clearSelection = () => setSelection({ scope: scopeKey, ids: EMPTY_SET });
  const selectedItems = items.filter((item) => selectedIds.has(item.id));

  // ---- Bật / tắt mã (tắt = có modal cảnh báo vì khách đang giữ mã sẽ không dùng được nữa)
  const setStatus = useSetCouponStatus();
  const bulk = useBulkCouponStatus();
  const [disableTarget, setDisableTarget] = useState<Coupon | null>(null);
  const [bulkDisable, setBulkDisable] = useState(false);

  const enableCoupon = async (coupon: Coupon) => {
    try {
      await setStatus.mutateAsync({ id: coupon.id, isActive: true });
      toast.success(`Đã bật mã ${coupon.code}`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const disableCoupon = async () => {
    if (!disableTarget) return;
    try {
      await setStatus.mutateAsync({ id: disableTarget.id, isActive: false });
      toast.success(`Đã tắt mã ${disableTarget.code}`);
    } catch (err) {
      toast.error(getErrorMessage(err));
      throw err; // giữ modal mở để thử lại hoặc hủy
    }
  };

  const runBulkStatus = async (isActive: boolean) => {
    const ids = selectedItems.map((item) => item.id);
    const result = await bulk.mutateAsync({ ids, isActive });
    reportBulk(result, isActive ? "bật" : "tắt", "mã giảm giá");
    clearSelection();
  };

  const copyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      toast.success(`Đã sao chép mã ${code}`);
    } catch {
      toast.error("Không thể sao chép mã");
    }
  };

  const handleExport = async (scope: ExportScope, format: ExportFormat) => {
    const rows =
      scope === "page"
        ? items
        : scope === "selected"
          ? selectedItems
          : await couponApi.listAll({
              search,
              isActive: params.isActive,
              campaignType,
              sortBy,
              sortOrder,
            });
    if (rows.length === 0) return 0;

    const scopeName =
      scope === "page" ? "trang-hien-tai" : scope === "selected" ? "da-chon" : "tat-ca";
    await exportCoupons(rows, format, scopeName);
    return rows.length;
  };

  // ---- Sắp xếp
  const handleColumnSort = (key: string) => {
    const column = key as CouponSortBy;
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

  const hasFilters = search !== "" || status !== "all" || campaignType !== undefined;
  const clearFilters = () => patchParams({ q: undefined, status: undefined, campaign: undefined });

  // ---- Cột bảng
  const columns: DataTableColumn<Coupon>[] = [
    {
      key: "code",
      header: "Mã giảm giá",
      sortKey: "code",
      cell: (coupon) => (
        <div className="min-w-0">
          <Link
            to={PATHS.couponEdit(coupon.id)}
            className="block truncate rounded font-mono font-semibold tracking-wide outline-none hover:text-primary focus-visible:ring-[3px] focus-visible:ring-ring/40"
          >
            {coupon.code}
          </Link>
          <p className="max-w-64 truncate text-xs text-muted-foreground">
            {coupon.description || "Chưa có mô tả"}
          </p>
        </div>
      ),
    },
    {
      key: "campaign",
      header: "Chương trình",
      hideBelow: "5xl",
      sortKey: "campaignType",
      cell: (coupon) => {
        const meta = CAMPAIGN_META[coupon.campaignType];
        return (
          <div className="space-y-1">
            <Badge variant={meta.tone}>{meta.label}</Badge>
            <p className="text-xs text-muted-foreground">
              {!meta.collectable
                ? "Tự động tặng"
                : coupon.isPublic
                  ? "Công khai"
                  : "Không công khai"}
            </p>
          </div>
        );
      },
    },
    {
      key: "discount",
      header: "Mức giảm",
      sortKey: "discountValue",
      cell: (coupon) => (
        <div className="leading-tight">
          <p className="font-semibold">{coupon.discountValue}%</p>
          <p className="text-xs text-muted-foreground">
            {coupon.maxDiscount
              ? `Tối đa ${formatCurrency(coupon.maxDiscount)}`
              : "Không giới hạn mức giảm"}
          </p>
        </div>
      ),
    },
    {
      key: "minOrder",
      header: "Đơn tối thiểu",
      hideBelow: "6xl",
      sortKey: "minOrderValue",
      align: "right",
      className: "whitespace-nowrap",
      cell: (coupon) =>
        coupon.minOrderValue > 0 ? (
          formatCurrency(coupon.minOrderValue)
        ) : (
          <span className="text-muted-foreground">Không yêu cầu</span>
        ),
    },
    {
      key: "usage",
      header: "Lượt dùng",
      hideBelow: "4xl",
      sortKey: "usedCount",
      cell: (coupon) => {
        const percent =
          coupon.usageLimit === null
            ? 0
            : Math.min(100, Math.round((coupon.usedCount / coupon.usageLimit) * 100));
        return (
          <div className="w-28 space-y-1.5">
            <p className="text-sm tabular-nums">
              <span className="font-medium">{formatNumber(coupon.usedCount)}</span>
              <span className="text-muted-foreground">
                {" "}
                / {coupon.usageLimit === null ? "∞" : formatNumber(coupon.usageLimit)}
              </span>
            </p>
            {coupon.usageLimit !== null && (
              <div
                role="progressbar"
                aria-label="Tỷ lệ đã dùng"
                aria-valuenow={percent}
                aria-valuemin={0}
                aria-valuemax={100}
                className="h-1.5 overflow-hidden rounded-full bg-muted"
              >
                <div
                  className={cn(
                    "h-full rounded-full",
                    percent >= 100 ? "bg-warning" : "bg-primary",
                  )}
                  style={{ width: `${percent}%` }}
                />
              </div>
            )}
          </div>
        );
      },
    },
    {
      key: "validity",
      header: "Thời hạn",
      className: "whitespace-nowrap",
      cell: (coupon) => {
        const hint = timeHint(coupon);
        return (
          <div className="leading-tight">
            <p>{validityText(coupon)}</p>
            {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
          </div>
        );
      },
    },
    {
      key: "status",
      header: "Trạng thái",
      sortKey: "isActive",
      cell: (coupon) => {
        const meta = COUPON_STATE_META[getCouponState(coupon)];
        return (
          <Badge variant={meta.tone}>
            <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
            {meta.label}
          </Badge>
        );
      },
    },
    {
      key: "actions",
      header: <span className="sr-only">Thao tác</span>,
      align: "right",
      cell: (coupon) => (
        <div className="flex items-center justify-end gap-1">
          <Tooltip content="Sửa mã" side="top">
            <Link
              to={PATHS.couponEdit(coupon.id)}
              aria-label={`Sửa mã ${coupon.code}`}
              className={buttonVariants({ variant: "ghost", size: "icon-sm" })}
            >
              <PencilSimple className="size-4.5" />
            </Link>
          </Tooltip>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={`Thêm thao tác cho ${coupon.code}`}
              >
                <DotsThreeVertical className="size-5" weight="bold" />
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent className="min-w-52">
              <DropdownMenuItem asChild>
                <Link to={PATHS.couponEdit(coupon.id)}>
                  <PencilSimple /> Sửa mã giảm giá
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => void copyCode(coupon.code)}>
                <Copy /> Sao chép mã
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              {coupon.isActive ? (
                <DropdownMenuItem danger onSelect={() => setDisableTarget(coupon)}>
                  <Power /> Tắt mã
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem onSelect={() => void enableCoupon(coupon)}>
                  <Power /> Bật mã
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ),
    },
  ];

  const emptyState = hasFilters ? (
    <EmptyState
      icon={MagnifyingGlass}
      title="Không tìm thấy mã giảm giá phù hợp"
      description="Thử đổi từ khóa hoặc bỏ bớt bộ lọc."
      action={
        <Button variant="outline" onClick={clearFilters}>
          <X /> Xóa bộ lọc
        </Button>
      }
    />
  ) : (
    <EmptyState
      icon={Ticket}
      title="Chưa có mã giảm giá nào"
      description="Tạo mã đầu tiên để bắt đầu các chương trình khuyến mãi."
      action={
        <Link to={PATHS.couponCreate} className={buttonVariants()}>
          <Plus /> Thêm mã giảm giá
        </Link>
      }
    />
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <StatusTabs
          value={status}
          filters={COUPON_STATUS_FILTERS}
          counts={
            summary && { all: summary.total, active: summary.active, inactive: summary.inactive }
          }
          onChange={(next) => patchParams({ status: next === "all" ? undefined : next })}
        />
        <div className="flex items-center gap-3">
          <ExportMenu
            unit="mã giảm giá"
            pageCount={items.length}
            selectedCount={selectedItems.length}
            total={pagination?.total ?? 0}
            onExport={handleExport}
          />
          <Link to={PATHS.couponCreate} className={buttonVariants()}>
            <Plus weight="bold" />
            Thêm mã giảm giá
          </Link>
        </div>
      </div>

      <Card className="overflow-hidden p-0">
        <div className="flex flex-wrap items-center gap-3 p-4 sm:p-5">
          <SearchInput
            value={search}
            onSearch={handleSearch}
            placeholder="Tìm theo mã hoặc mô tả…"
            aria-label="Tìm mã giảm giá"
          />

          <Select
            className="w-52"
            value={campaignType ?? "all"}
            onValueChange={(value) =>
              patchParams({ campaign: value === "all" ? undefined : value })
            }
            options={CAMPAIGN_FILTER_OPTIONS}
            aria-label="Lọc theo chương trình"
          />

          <div className="flex items-center gap-2">
            <Label
              htmlFor="coupon-sort"
              className="hidden font-normal text-muted-foreground sm:inline"
            >
              Sắp xếp
            </Label>
            <Select
              id="coupon-sort"
              className="w-48"
              value={`${sortBy}:${sortOrder}`}
              onValueChange={handleSortSelect}
              options={SORT_OPTIONS}
              aria-label="Sắp xếp mã giảm giá"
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
            title="Không tải được danh sách mã giảm giá"
            error={error}
            onRetry={() => void refetch()}
          />
        ) : (
          <>
            <DataTable
              caption="Danh sách mã giảm giá"
              columns={columns}
              rows={items}
              getRowId={(coupon) => coupon.id}
              loading={isPending}
              fetching={isFetching && !isPending}
              skeletonRows={limit}
              selectedIds={selectedIds}
              onSelectedChange={setSelectedIds}
              sortBy={sortBy}
              sortOrder={sortOrder}
              onSortChange={handleColumnSort}
              empty={emptyState}
              tableClassName="min-w-160"
            />

            {pagination && pagination.total > 0 && (
              <TablePagination
                page={pagination.page}
                pageSize={limit}
                total={pagination.total}
                totalPages={pagination.totalPages}
                disabled={isFetching}
                unit="mã giảm giá"
                onPageChange={(next) => patchParams({ page: next }, { keepPage: true })}
                onPageSizeChange={(size) => patchParams({ limit: size })}
              />
            )}
          </>
        )}
      </Card>

      <BulkActionBar
        count={selectedItems.length}
        unit="mã giảm giá"
        disabled={bulk.isPending}
        showLabel="Bật"
        hideLabel="Tắt"
        showIcon={CheckCircle}
        hideIcon={Prohibit}
        onShow={() => void runBulkStatus(true)}
        onHide={() => setBulkDisable(true)}
        onClear={clearSelection}
      />

      {/* Modal cảnh báo: tắt một mã */}
      <ConfirmDialog
        open={disableTarget !== null}
        onOpenChange={(open) => !open && setDisableTarget(null)}
        tone="warning"
        title={`Tắt mã “${disableTarget?.code ?? ""}”?`}
        description={
          <div className="space-y-2">
            <p>
              Khách hàng không thể áp dụng mã này khi thanh toán, kể cả người đã nhận mã trong ví.
            </p>
            <p>Bạn có thể bật lại bất cứ lúc nào.</p>
          </div>
        }
        confirmLabel="Tắt mã"
        onConfirm={disableCoupon}
      />

      {/* Modal cảnh báo: tắt hàng loạt */}
      <ConfirmDialog
        open={bulkDisable}
        onOpenChange={setBulkDisable}
        tone="warning"
        title={`Tắt ${selectedItems.length} mã đã chọn?`}
        description={
          <div className="space-y-2">
            <p>
              Khách hàng không thể áp dụng các mã này khi thanh toán, kể cả người đã nhận mã trong
              ví.
            </p>
            <p>Bạn có thể bật lại bất cứ lúc nào.</p>
          </div>
        }
        confirmLabel="Tắt mã"
        onConfirm={() => runBulkStatus(false)}
      />
    </div>
  );
}
