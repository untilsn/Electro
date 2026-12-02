import { useCallback, useEffect, useMemo, useState } from "react";
import { MagnifyingGlass, Plus, SealCheck, X } from "@phosphor-icons/react";
import { Link, useSearchParams } from "react-router-dom";

import { brandApi } from "@/api/brandApi";
import BulkActionBar from "@/components/common/BulkActionBar";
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
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import {
  parsePageSize,
  parsePositiveInt,
  parseStatusFilter,
  statusToIsActive,
  type StatusFilter,
} from "@/constants/tableConstant";
import { useBrands, useBulkBrandAction, type BulkAction } from "@/hooks/useBrands";
import { cn } from "@/lib/utils";
import { PATHS } from "@/routers/paths";
import type { Brand, BrandListParams, BrandSortBy } from "@/types/brand";
import { reportBulk } from "@/utils/bulk";
import type { ExportFormat } from "@/utils/exportData";
import { exportBrands } from "@/utils/exportBrands";
import { formatDate, formatNumber } from "@/utils/format";

import BrandRowActions from "./components/BrandRowActions";
import BrandStatusBadge from "./components/BrandStatusBadge";
import DeleteBrandDialog from "./components/DeleteBrandDialog";

const DEFAULT_SORT: { sortBy: BrandSortBy; sortOrder: SortOrder } = {
  sortBy: "name",
  sortOrder: "asc",
};

const SORT_OPTIONS: { value: string; label: string }[] = [
  { value: "name:asc", label: "Tên A → Z" },
  { value: "name:desc", label: "Tên Z → A" },
  { value: "createdAt:desc", label: "Mới tạo nhất" },
  { value: "createdAt:asc", label: "Tạo lâu nhất" },
  { value: "updatedAt:desc", label: "Cập nhật gần đây" },
  { value: "updatedAt:asc", label: "Cập nhật lâu nhất" },
  { value: "isActive:desc", label: "Đang hiển thị trước" },
  { value: "isActive:asc", label: "Đang ẩn trước" },
];

const SORT_KEYS = new Set<string>(["name", "createdAt", "updatedAt", "isActive"]);

/** Bấm tiêu đề cột lần đầu: hướng mặc định hợp lý theo từng cột (ngày/trạng thái: mới/đang hiển thị trước) */
const FIRST_SORT_ORDER: Record<BrandSortBy, SortOrder> = {
  name: "asc",
  createdAt: "desc",
  updatedAt: "desc",
  isActive: "desc",
};

const EMPTY_SET: ReadonlySet<string> = new Set();

const BULK_VERB = { show: "hiển thị", hide: "ẩn", delete: "xóa" } as const;

export default function BrandsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  // ---- Bộ lọc / sắp xếp / phân trang: URL là nguồn dữ liệu duy nhất (reload, chia sẻ link vẫn giữ nguyên)
  const page = parsePositiveInt(searchParams.get("page"), 1);
  const limit = parsePageSize(searchParams.get("limit"));
  const search = searchParams.get("q") ?? "";
  const status: StatusFilter = parseStatusFilter(searchParams.get("status"));
  const sortByParam = searchParams.get("sortBy") ?? "";
  const sortBy = (SORT_KEYS.has(sortByParam) ? sortByParam : DEFAULT_SORT.sortBy) as BrandSortBy;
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

  const params: BrandListParams = useMemo(
    () => ({ page, limit, search, isActive: statusToIsActive(status), sortBy, sortOrder }),
    [page, limit, search, status, sortBy, sortOrder],
  );

  const { data, isPending, isFetching, isError, error, refetch } = useBrands(params);
  const items = useMemo(() => data?.items ?? [], [data]);
  const pagination = data?.pagination;
  const summary = data?.summary;

  // Xóa hết ở trang cuối -> trang đó không còn dòng nào: lùi về trang cuối thực sự có dữ liệu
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

  // ---- Hành động
  const [deleteTarget, setDeleteTarget] = useState<Brand | null>(null);
  const [bulkConfirm, setBulkConfirm] = useState<Exclude<BulkAction, "show"> | null>(null);
  const bulk = useBulkBrandAction();

  const runBulk = async (action: BulkAction) => {
    const ids = selectedItems.map((item) => item.id);
    const result = await bulk.mutateAsync({ ids, action });
    reportBulk(result, BULK_VERB[action], "thương hiệu");
    clearSelection();
  };

  const handleExport = async (scope: ExportScope, format: ExportFormat) => {
    const rows =
      scope === "page"
        ? items
        : scope === "selected"
          ? selectedItems
          : await brandApi.listAll({ search, isActive: params.isActive, sortBy, sortOrder });
    if (rows.length === 0) return 0;

    const scopeName = scope === "page" ? "trang-hien-tai" : scope === "selected" ? "da-chon" : "tat-ca";
    await exportBrands(rows, format, scopeName);
    return rows.length;
  };

  // ---- Sắp xếp
  const handleColumnSort = (key: string) => {
    const column = key as BrandSortBy;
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

  const hasFilters = search !== "" || status !== "all";
  const clearFilters = () => patchParams({ q: undefined, status: undefined });

  // ---- Cột bảng
  const columns: DataTableColumn<Brand>[] = [
    {
      key: "name",
      header: "Thương hiệu",
      sortKey: "name",
      cell: (brand) => (
        <div className="flex min-w-0 items-center gap-3">
          <ImageThumb
            src={brand.logo}
            alt={brand.name}
            fallbackIcon={SealCheck}
            className="size-11 rounded-xl border border-border/60 bg-white object-contain p-1.5"
          />
          <div className="min-w-0">
            <Link
              to={PATHS.brandDetail(brand.id)}
              className="block max-w-full truncate rounded font-medium outline-none hover:text-primary focus-visible:ring-[3px] focus-visible:ring-ring/40"
            >
              {brand.name}
            </Link>
            <p className="truncate font-mono text-xs text-muted-foreground">/{brand.slug}</p>
          </div>
        </div>
      ),
    },
    {
      key: "description",
      header: "Mô tả",
      cell: (brand) =>
        brand.description ? (
          <p className="line-clamp-2 max-w-72 text-muted-foreground">{brand.description}</p>
        ) : (
          <span className="text-muted-foreground/60">—</span>
        ),
    },
    {
      key: "products",
      header: "Sản phẩm",
      align: "right",
      cell: (brand) => (
        <span className={cn("font-medium", brand.productCount === 0 && "text-muted-foreground")}>
          {formatNumber(brand.productCount)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Trạng thái",
      sortKey: "isActive",
      cell: (brand) => <BrandStatusBadge isActive={brand.isActive} />,
    },
    {
      key: "createdAt",
      header: "Ngày tạo",
      sortKey: "createdAt",
      className: "whitespace-nowrap text-muted-foreground",
      cell: (brand) => formatDate(brand.createdAt),
    },
    {
      key: "actions",
      header: <span className="sr-only">Thao tác</span>,
      align: "right",
      cell: (brand) => (
        <BrandRowActions brand={brand} onDelete={setDeleteTarget} />
      ),
    },
  ];

  const selectedProductCount = selectedItems.reduce((sum, item) => sum + item.productCount, 0);
  const selectedWithProducts = selectedItems.filter((item) => item.productCount > 0).length;

  const emptyState = hasFilters ? (
    <EmptyState
      icon={MagnifyingGlass}
      title="Không tìm thấy thương hiệu phù hợp"
      description="Thử đổi từ khóa hoặc bỏ bớt bộ lọc."
      action={
        <Button variant="outline" onClick={clearFilters}>
          <X /> Xóa bộ lọc
        </Button>
      }
    />
  ) : (
    <EmptyState
      icon={SealCheck}
      title="Chưa có thương hiệu nào"
      description="Tạo thương hiệu đầu tiên để gắn cho sản phẩm."
      action={
        <Link to={PATHS.brandCreate} className={buttonVariants()}>
          <Plus /> Thêm thương hiệu
        </Link>
      }
    />
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <StatusTabs
          value={status}
          counts={
            summary && { all: summary.total, active: summary.active, inactive: summary.inactive }
          }
          onChange={(next) => patchParams({ status: next === "all" ? undefined : next })}
        />
        <div className="flex items-center gap-3">
          <ExportMenu
            unit="thương hiệu"
            pageCount={items.length}
            selectedCount={selectedItems.length}
            total={pagination?.total ?? 0}
            onExport={handleExport}
          />
          <Link to={PATHS.brandCreate} className={buttonVariants()}>
            <Plus weight="bold" />
            Thêm thương hiệu
          </Link>
        </div>
      </div>

      <Card className="overflow-hidden p-0">
        <div className="flex flex-wrap items-center gap-3 p-4 sm:p-5">
          <SearchInput
            value={search}
            onSearch={handleSearch}
            placeholder="Tìm theo tên thương hiệu…"
            aria-label="Tìm thương hiệu"
          />

          <div className="flex items-center gap-2">
            <Label htmlFor="brand-sort" className="hidden font-normal text-muted-foreground sm:inline">
              Sắp xếp
            </Label>
            <Select
              id="brand-sort"
              className="w-60"
              value={`${sortBy}:${sortOrder}`}
              onValueChange={handleSortSelect}
              options={SORT_OPTIONS}
              aria-label="Sắp xếp thương hiệu"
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
            title="Không tải được danh sách thương hiệu"
            error={error}
            onRetry={() => void refetch()}
          />
        ) : (
          <>
            <DataTable
              caption="Danh sách thương hiệu"
              columns={columns}
              rows={items}
              getRowId={(brand) => brand.id}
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
                unit="thương hiệu"
                onPageChange={(next) => patchParams({ page: next }, { keepPage: true })}
                onPageSizeChange={(size) => patchParams({ limit: size })}
              />
            )}
          </>
        )}
      </Card>

      <BulkActionBar
        count={selectedItems.length}
        unit="thương hiệu"
        disabled={bulk.isPending}
        onShow={() => void runBulk("show")}
        onHide={() => setBulkConfirm("hide")}
        onDelete={() => setBulkConfirm("delete")}
        onClear={clearSelection}
      />

      {/* Modal cảnh báo: xóa một thương hiệu */}
      <DeleteBrandDialog
        brand={deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onDeleted={() => {
          // dòng đã xóa không còn: bỏ khỏi lựa chọn
          if (deleteTarget) {
            const next = new Set(selectedIds);
            next.delete(deleteTarget.id);
            setSelectedIds(next);
          }
        }}
      />

      {/* Modal cảnh báo: ẩn / xóa hàng loạt */}
      <ConfirmDialog
        open={bulkConfirm !== null}
        onOpenChange={(open) => !open && setBulkConfirm(null)}
        tone={bulkConfirm === "delete" ? "danger" : "warning"}
        title={
          bulkConfirm === "delete"
            ? `Xóa ${selectedItems.length} thương hiệu đã chọn?`
            : `Ẩn ${selectedItems.length} thương hiệu đã chọn?`
        }
        description={
          bulkConfirm === "delete" ? (
            <div className="space-y-2">
              <p>Các thương hiệu đã chọn sẽ bị xóa vĩnh viễn.</p>
              {selectedWithProducts > 0 && (
                <p className="rounded-xl bg-warning/10 px-3 py-2 text-warning">
                  {selectedWithProducts} thương hiệu đang có sản phẩm nên sẽ không xóa được. Hãy ẩn
                  chúng thay vì xóa.
                </p>
              )}
              <p className="font-medium text-danger">Hành động này không thể hoàn tác.</p>
            </div>
          ) : (
            <div className="space-y-2">
              <p>Khách hàng sẽ không còn thấy các thương hiệu này ở cửa hàng.</p>
              {selectedProductCount > 0 && (
                <p>
                  Ảnh hưởng tới <strong className="text-foreground">{selectedProductCount}</strong>{" "}
                  sản phẩm thuộc các thương hiệu này. Bạn có thể hiển thị lại bất cứ lúc nào.
                </p>
              )}
            </div>
          )
        }
        confirmLabel={bulkConfirm === "delete" ? "Xóa thương hiệu" : "Ẩn thương hiệu"}
        onConfirm={() => (bulkConfirm ? runBulk(bulkConfirm) : undefined)}
      />
    </div>
  );
}
