import { useCallback, useEffect, useMemo, useState } from "react";
import { FolderSimplePlus, Folders, MagnifyingGlass, Plus, X } from "@phosphor-icons/react";
import { Link, useSearchParams } from "react-router-dom";

import { categoryApi } from "@/api/categoryApi";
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
import { useBulkCategoryAction, useCategories, type BulkAction } from "@/hooks/useCategories";
import { cn } from "@/lib/utils";
import { PATHS } from "@/routers/paths";
import type { Category, CategoryListParams, CategorySortBy } from "@/types/category";
import { reportBulk } from "@/utils/bulk";
import { exportCategories } from "@/utils/exportCategories";
import type { ExportFormat } from "@/utils/exportData";
import { formatDate, formatNumber } from "@/utils/format";

import CategoryRowActions from "./components/CategoryRowActions";
import CategoryStatusBadge from "./components/CategoryStatusBadge";
import DeleteCategoryDialog from "./components/DeleteCategoryDialog";

const DEFAULT_SORT: { sortBy: CategorySortBy; sortOrder: SortOrder } = {
  sortBy: "order",
  sortOrder: "asc",
};

const SORT_OPTIONS: { value: string; label: string }[] = [
  { value: "order:asc", label: "Thứ tự hiển thị (tăng dần)" },
  { value: "order:desc", label: "Thứ tự hiển thị (giảm dần)" },
  { value: "name:asc", label: "Tên A → Z" },
  { value: "name:desc", label: "Tên Z → A" },
  { value: "createdAt:desc", label: "Mới tạo nhất" },
  { value: "createdAt:asc", label: "Tạo lâu nhất" },
  { value: "updatedAt:desc", label: "Cập nhật gần đây" },
  { value: "updatedAt:asc", label: "Cập nhật lâu nhất" },
  { value: "isActive:desc", label: "Đang hiển thị trước" },
  { value: "isActive:asc", label: "Đang ẩn trước" },
];

const SORT_KEYS = new Set<string>(["order", "name", "createdAt", "updatedAt", "isActive"]);

/** Bấm tiêu đề cột lần đầu: hướng mặc định hợp lý theo từng cột (ngày/trạng thái: mới/đang hiển thị trước) */
const FIRST_SORT_ORDER: Record<CategorySortBy, SortOrder> = {
  order: "asc",
  name: "asc",
  createdAt: "desc",
  updatedAt: "desc",
  isActive: "desc",
};

const EMPTY_SET: ReadonlySet<string> = new Set();

const BULK_VERB = { show: "hiển thị", hide: "ẩn", delete: "xóa" } as const;

export default function CategoriesPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  // ---- Bộ lọc / sắp xếp / phân trang: URL là nguồn dữ liệu duy nhất (reload, chia sẻ link vẫn giữ nguyên)
  const page = parsePositiveInt(searchParams.get("page"), 1);
  const limit = parsePageSize(searchParams.get("limit"));
  const search = searchParams.get("q") ?? "";
  const status: StatusFilter = parseStatusFilter(searchParams.get("status"));
  const sortByParam = searchParams.get("sortBy") ?? "";
  const sortBy = (SORT_KEYS.has(sortByParam) ? sortByParam : DEFAULT_SORT.sortBy) as CategorySortBy;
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

  const params: CategoryListParams = useMemo(
    () => ({ page, limit, search, isActive: statusToIsActive(status), sortBy, sortOrder }),
    [page, limit, search, status, sortBy, sortOrder],
  );

  const { data, isPending, isFetching, isError, error, refetch } = useCategories(params);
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
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [bulkConfirm, setBulkConfirm] = useState<Exclude<BulkAction, "show"> | null>(null);
  const bulk = useBulkCategoryAction();

  const runBulk = async (action: BulkAction) => {
    const ids = selectedItems.map((item) => item.id);
    const result = await bulk.mutateAsync({ ids, action });
    reportBulk(result, BULK_VERB[action], "danh mục");
    clearSelection();
  };

  const handleExport = async (scope: ExportScope, format: ExportFormat) => {
    const rows =
      scope === "page"
        ? items
        : scope === "selected"
          ? selectedItems
          : await categoryApi.listAll({ search, isActive: params.isActive, sortBy, sortOrder });
    if (rows.length === 0) return 0;

    const scopeName = scope === "page" ? "trang-hien-tai" : scope === "selected" ? "da-chon" : "tat-ca";
    await exportCategories(rows, format, scopeName);
    return rows.length;
  };

  // ---- Sắp xếp
  const handleColumnSort = (key: string) => {
    const column = key as CategorySortBy;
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
  const columns: DataTableColumn<Category>[] = [
    {
      key: "name",
      header: "Danh mục",
      sortKey: "name",
      cell: (category) => (
        <div className="flex min-w-0 items-center gap-3">
          <ImageThumb
            src={category.image}
            alt={category.name}
            fallbackIcon={Folders}
            className="size-11 rounded-xl"
          />
          <div className="min-w-0">
            <Link
              to={PATHS.categoryDetail(category.id)}
              className="block truncate rounded font-medium outline-none hover:text-primary focus-visible:ring-[3px] focus-visible:ring-ring/40"
            >
              {category.name}
            </Link>
            <p className="truncate font-mono text-xs text-muted-foreground">/{category.slug}</p>
          </div>
        </div>
      ),
    },
    {
      key: "order",
      header: "Thứ tự",
      sortKey: "order",
      align: "center",
      cell: (category) => (
        <span className="inline-flex min-w-8 justify-center rounded-lg bg-muted px-2 py-1 text-xs font-semibold">
          {category.order}
        </span>
      ),
    },
    {
      key: "attributes",
      header: "Thuộc tính",
      cell: (category) => {
        const filters = category.attributes.filter((attribute) => attribute.filterable).length;
        return (
          <div className="leading-tight">
            <p>{formatNumber(category.attributes.length)} thuộc tính</p>
            <p className="text-xs text-muted-foreground">{formatNumber(filters)} bộ lọc</p>
          </div>
        );
      },
    },
    {
      key: "products",
      header: "Sản phẩm",
      align: "right",
      cell: (category) => (
        <span className={cn("font-medium", category.productCount === 0 && "text-muted-foreground")}>
          {formatNumber(category.productCount)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Trạng thái",
      sortKey: "isActive",
      cell: (category) => <CategoryStatusBadge isActive={category.isActive} />,
    },
    {
      key: "createdAt",
      header: "Ngày tạo",
      sortKey: "createdAt",
      className: "whitespace-nowrap text-muted-foreground",
      cell: (category) => formatDate(category.createdAt),
    },
    {
      key: "actions",
      header: <span className="sr-only">Thao tác</span>,
      align: "right",
      cell: (category) => <CategoryRowActions category={category} onDelete={setDeleteTarget} />,
    },
  ];

  const selectedProductCount = selectedItems.reduce((sum, item) => sum + item.productCount, 0);
  const selectedWithProducts = selectedItems.filter((item) => item.productCount > 0).length;

  const emptyState = hasFilters ? (
    <EmptyState
      icon={MagnifyingGlass}
      title="Không tìm thấy danh mục phù hợp"
      description="Thử đổi từ khóa hoặc bỏ bớt bộ lọc."
      action={
        <Button variant="outline" onClick={clearFilters}>
          <X /> Xóa bộ lọc
        </Button>
      }
    />
  ) : (
    <EmptyState
      icon={FolderSimplePlus}
      title="Chưa có danh mục nào"
      description="Tạo danh mục đầu tiên để bắt đầu phân loại sản phẩm."
      action={
        <Link to={PATHS.categoryCreate} className={buttonVariants()}>
          <Plus /> Thêm danh mục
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
            unit="danh mục"
            pageCount={items.length}
            selectedCount={selectedItems.length}
            total={pagination?.total ?? 0}
            onExport={handleExport}
          />
          <Link to={PATHS.categoryCreate} className={buttonVariants()}>
            <Plus weight="bold" />
            Thêm danh mục
          </Link>
        </div>
      </div>

      <Card className="overflow-hidden p-0">
        <div className="flex flex-wrap items-center gap-3 p-4 sm:p-5">
          <SearchInput
            value={search}
            onSearch={handleSearch}
            placeholder="Tìm theo tên danh mục…"
            aria-label="Tìm danh mục"
          />

          <div className="flex items-center gap-2">
            <Label htmlFor="category-sort" className="hidden font-normal text-muted-foreground sm:inline">
              Sắp xếp
            </Label>
            <Select
              id="category-sort"
              className="w-60"
              value={`${sortBy}:${sortOrder}`}
              onValueChange={handleSortSelect}
              options={SORT_OPTIONS}
              aria-label="Sắp xếp danh mục"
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
            title="Không tải được danh sách danh mục"
            error={error}
            onRetry={() => void refetch()}
          />
        ) : (
          <>
            <DataTable
              caption="Danh sách danh mục sản phẩm"
              columns={columns}
              rows={items}
              getRowId={(category) => category.id}
              loading={isPending}
              fetching={isFetching && !isPending}
              skeletonRows={limit}
              selectedIds={selectedIds}
              onSelectedChange={setSelectedIds}
              sortBy={sortBy}
              sortOrder={sortOrder}
              onSortChange={handleColumnSort}
              empty={emptyState}
            />

            {pagination && pagination.total > 0 && (
              <TablePagination
                page={pagination.page}
                pageSize={limit}
                total={pagination.total}
                totalPages={pagination.totalPages}
                disabled={isFetching}
                unit="danh mục"
                onPageChange={(next) => patchParams({ page: next }, { keepPage: true })}
                onPageSizeChange={(size) => patchParams({ limit: size })}
              />
            )}
          </>
        )}
      </Card>

      <BulkActionBar
        count={selectedItems.length}
        unit="danh mục"
        disabled={bulk.isPending}
        onShow={() => void runBulk("show")}
        onHide={() => setBulkConfirm("hide")}
        onDelete={() => setBulkConfirm("delete")}
        onClear={clearSelection}
      />

      {/* Modal cảnh báo: xóa một danh mục */}
      <DeleteCategoryDialog
        category={deleteTarget}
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
            ? `Xóa ${selectedItems.length} danh mục đã chọn?`
            : `Ẩn ${selectedItems.length} danh mục đã chọn?`
        }
        description={
          bulkConfirm === "delete" ? (
            <div className="space-y-2">
              <p>Các danh mục và thuộc tính kỹ thuật của chúng sẽ bị xóa vĩnh viễn.</p>
              {selectedWithProducts > 0 && (
                <p className="rounded-xl bg-warning/10 px-3 py-2 text-warning">
                  {selectedWithProducts} danh mục đang có sản phẩm nên sẽ không xóa được. Hãy ẩn
                  chúng thay vì xóa.
                </p>
              )}
              <p className="font-medium text-danger">Hành động này không thể hoàn tác.</p>
            </div>
          ) : (
            <div className="space-y-2">
              <p>Khách hàng sẽ không còn thấy các danh mục này ở cửa hàng.</p>
              {selectedProductCount > 0 && (
                <p>
                  Ảnh hưởng tới <strong className="text-foreground">{selectedProductCount}</strong>{" "}
                  sản phẩm thuộc các danh mục này. Bạn có thể hiển thị lại bất cứ lúc nào.
                </p>
              )}
            </div>
          )
        }
        confirmLabel={bulkConfirm === "delete" ? "Xóa danh mục" : "Ẩn danh mục"}
        onConfirm={() => (bulkConfirm ? runBulk(bulkConfirm) : undefined)}
      />
    </div>
  );
}
