import { useCallback, useEffect, useMemo, useState } from "react";
import { MagnifyingGlass, Package, PlusCircle } from "@phosphor-icons/react";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";

import { productApi } from "@/api/productApi";
import BulkActionBar from "@/components/common/BulkActionBar";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import TablePagination from "@/components/common/data-table/TablePagination";
import { EmptyState, ErrorState } from "@/components/common/EmptyState";
import ExportMenu, { type ExportScope } from "@/components/common/ExportMenu";
import StatusTabs from "@/components/common/StatusTabs";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useBrandOptions, useCategoryOptions } from "@/hooks/useCatalog";
import {
  useBulkDelete,
  useBulkStatus,
  useProductCounts,
  useProductList,
  useSetProductStatus,
} from "@/hooks/useProducts";
import { PATHS } from "@/routers/paths";
import type { Product, ProductListParams } from "@/types/product";
import { reportBulk } from "@/utils/bulk";
import { getErrorMessage } from "@/utils/error";
import type { ExportFormat } from "@/utils/exportData";
import { exportProducts } from "@/utils/exportProducts";

import ProductsTable from "./components/ProductsTable";
import ProductsToolbar from "./components/ProductsToolbar";
import { useProductListParams, type ListState } from "./hooks/useProductListParams";

type Pending = { kind: "delete"; products: Product[] } | { kind: "hide"; products: Product[] };

const MAX_PER_REQUEST = 100; // giới hạn limit của server

/** Lấy toàn bộ sản phẩm khớp bộ lọc hiện tại (theo từng trang 100 sản phẩm) */
const fetchAll = async (params: ProductListParams) => {
  const first = await productApi.list({ ...params, page: 1, limit: MAX_PER_REQUEST });
  const rest = await Promise.all(
    Array.from({ length: Math.max(0, first.pagination.totalPages - 1) }, (_, index) =>
      productApi.list({ ...params, page: index + 2, limit: MAX_PER_REQUEST }),
    ),
  );
  return [first, ...rest].flatMap((result) => result.items);
};

const previewNames = (products: Product[]) => {
  const names = products.slice(0, 3).map((product) => product.name);
  const rest = products.length - names.length;
  return (
    <>
      {names.map((name) => (
        <b key={name} className="block truncate font-medium text-foreground">
          {name}
        </b>
      ))}
      {rest > 0 && <span className="block">và {rest} sản phẩm khác</span>}
    </>
  );
};

export default function ProductsPage() {
  const { state, apiParams, update, reset, hasFilters } = useProductListParams();

  const list = useProductList(apiParams);
  const counts = useProductCounts({
    search: apiParams.search,
    category: apiParams.category,
    brand: apiParams.brand,
    isHot: apiParams.isHot,
  });
  const categories = useCategoryOptions();
  const brands = useBrandOptions();

  const setStatus = useSetProductStatus();
  const bulkStatus = useBulkStatus();
  const bulkDelete = useBulkDelete();

  const [selected, setSelected] = useState<Map<string, Product>>(new Map());
  const [pending, setPending] = useState<Pending | null>(null);
  const [busyIds, setBusyIds] = useState<Set<string>>(new Set());

  const items = useMemo(() => list.data?.items ?? [], [list.data]);
  const total = list.data?.pagination.total ?? 0;
  const totalPages = list.data?.pagination.totalPages ?? 1;

  // Xóa hết sản phẩm ở trang cuối thì lùi về trang trước
  useEffect(() => {
    if (list.data && items.length === 0 && state.page > 1) {
      update({ page: Math.max(1, totalPages) });
    }
  }, [list.data, items.length, state.page, totalPages, update]);

  /** Dữ liệu mới nhất của các dòng đã chọn (tránh dùng bản cũ khi xuất file) */
  const selectedProducts = useMemo(() => {
    const latest = new Map(items.map((item) => [item.id, item]));
    return [...selected.values()].map((product) => latest.get(product.id) ?? product);
  }, [selected, items]);
  const selectedIds = useMemo(() => new Set(selected.keys()), [selected]);

  const change = useCallback(
    (patch: Partial<ListState>) => {
      if (Object.keys(patch).some((key) => key !== "page")) setSelected(new Map());
      update(patch);
    },
    [update],
  );

  const handleReset = () => {
    setSelected(new Map());
    reset();
  };

  /** Bảng chỉ báo id được chọn; giữ lại đối tượng sản phẩm (kể cả ở trang khác) để xuất file */
  const handleSelectedChange = (ids: Set<string>) =>
    setSelected((prev) => {
      const visible = new Map(items.map((item) => [item.id, item]));
      const next = new Map<string, Product>();
      for (const id of ids) {
        const product = prev.get(id) ?? visible.get(id);
        if (product) next.set(id, product);
      }
      return next;
    });

  const withBusy = async (ids: string[], task: () => Promise<unknown>) => {
    setBusyIds((prev) => new Set([...prev, ...ids]));
    try {
      await task();
    } finally {
      setBusyIds((prev) => new Set([...prev].filter((id) => !ids.includes(id))));
    }
  };

  const applyStatus = (
    product: Product,
    flags: { isActive?: boolean; isHot?: boolean },
    message: string,
  ) =>
    withBusy([product.id], async () => {
      try {
        await setStatus.mutateAsync({ id: product.id, ...flags });
        toast.success(message);
      } catch (error) {
        toast.error(getErrorMessage(error));
      }
    });

  const handleToggleActive = (product: Product, active: boolean) => {
    // Ẩn sản phẩm ảnh hưởng tới cửa hàng nên cần xác nhận; bật lại thì làm ngay
    if (!active) setPending({ kind: "hide", products: [product] });
    else void applyStatus(product, { isActive: true }, `Đã hiển thị "${product.name}"`);
  };

  const handleToggleHot = (product: Product) =>
    void applyStatus(
      product,
      { isHot: !product.isHot },
      product.isHot ? "Đã bỏ nổi bật" : "Đã đánh dấu nổi bật",
    );

  const showSelected = async () => {
    const ids = selectedProducts.map((product) => product.id);
    await withBusy(ids, async () => {
      try {
        reportBulk(await bulkStatus.mutateAsync({ ids, isActive: true }), "hiển thị", "sản phẩm");
      } catch (error) {
        toast.error(getErrorMessage(error));
      }
    });
  };

  const confirmPending = async () => {
    if (!pending) return;
    const ids = pending.products.map((product) => product.id);

    await withBusy(ids, async () => {
      try {
        if (pending.kind === "hide") {
          reportBulk(await bulkStatus.mutateAsync({ ids, isActive: false }), "ẩn", "sản phẩm");
        } else {
          reportBulk(await bulkDelete.mutateAsync(ids), "xóa", "sản phẩm");
          setSelected((prev) => {
            const next = new Map(prev);
            ids.forEach((id) => next.delete(id));
            return next;
          });
        }
      } catch (error) {
        toast.error(getErrorMessage(error));
        throw error;
      }
    });
  };

  const handleExport = async (scope: ExportScope, format: ExportFormat) => {
    const rows =
      scope === "page" ? items : scope === "selected" ? selectedProducts : await fetchAll(apiParams);
    if (rows.length === 0) return 0;

    const scopeName = scope === "page" ? "trang-hien-tai" : scope === "selected" ? "da-chon" : "tat-ca";
    await exportProducts(rows, format, scopeName);
    return rows.length;
  };

  const initialLoading = list.isLoading;
  const bulkBusy = bulkStatus.isPending || bulkDelete.isPending;
  const isDelete = pending?.kind === "delete";
  const multi = (pending?.products.length ?? 0) > 1;

  const emptyState = hasFilters ? (
    <EmptyState
      icon={MagnifyingGlass}
      title="Không tìm thấy sản phẩm phù hợp"
      description="Thử đổi từ khóa hoặc bỏ bớt bộ lọc."
      action={
        <Button variant="outline" onClick={handleReset}>
          Xóa bộ lọc
        </Button>
      }
    />
  ) : (
    <EmptyState
      icon={Package}
      title="Chưa có sản phẩm nào"
      description="Thêm sản phẩm đầu tiên để bắt đầu bán hàng."
      action={
        <Link to={PATHS.productCreate} className={buttonVariants()}>
          <PlusCircle weight="bold" />
          Thêm sản phẩm
        </Link>
      }
    />
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <StatusTabs
          value={state.status}
          counts={counts.data}
          onChange={(status) => change({ status })}
        />
        <div className="flex items-center gap-3">
          <ExportMenu
            unit="sản phẩm"
            pageCount={items.length}
            selectedCount={selectedProducts.length}
            total={total}
            onExport={handleExport}
          />
          <Link to={PATHS.productCreate} className={buttonVariants()}>
            <PlusCircle weight="bold" />
            Thêm sản phẩm
          </Link>
        </div>
      </div>

      <Card className="overflow-hidden p-0">
        <div className="p-4 sm:p-5">
          <ProductsToolbar
            state={state}
            categories={categories.data ?? []}
            brands={brands.data ?? []}
            hasFilters={hasFilters}
            onChange={change}
            onReset={handleReset}
          />
        </div>

        {list.isError && !list.data ? (
          <ErrorState
            title="Không tải được danh sách sản phẩm"
            error={list.error}
            onRetry={() => void list.refetch()}
          />
        ) : (
          <>
            <ProductsTable
              items={items}
              loading={initialLoading}
              fetching={list.isFetching}
              sort={state.sort}
              selectedIds={selectedIds}
              busyIds={busyIds}
              empty={emptyState}
              onSortChange={(sort) => change({ sort })}
              onSelectedChange={handleSelectedChange}
              onToggleActive={handleToggleActive}
              onToggleHot={handleToggleHot}
              onDelete={(product) => setPending({ kind: "delete", products: [product] })}
            />

            {total > 0 && (
              <TablePagination
                page={state.page}
                pageSize={state.limit}
                total={total}
                totalPages={totalPages}
                disabled={list.isFetching}
                unit="sản phẩm"
                onPageChange={(page) => update({ page })}
                onPageSizeChange={(limit) => change({ limit })}
              />
            )}
          </>
        )}
      </Card>

      <BulkActionBar
        count={selected.size}
        unit="sản phẩm"
        disabled={bulkBusy}
        onShow={() => void showSelected()}
        onHide={() => setPending({ kind: "hide", products: selectedProducts })}
        onDelete={() => setPending({ kind: "delete", products: selectedProducts })}
        onClear={() => setSelected(new Map())}
      />

      <ConfirmDialog
        open={pending !== null}
        onOpenChange={(open) => {
          if (!open) setPending(null);
        }}
        tone={isDelete ? "danger" : "warning"}
        title={
          isDelete
            ? multi
              ? `Xóa ${pending?.products.length} sản phẩm?`
              : "Xóa sản phẩm này?"
            : multi
              ? `Ẩn ${pending?.products.length} sản phẩm?`
              : "Ẩn sản phẩm này?"
        }
        description={
          <div className="space-y-2">
            <div>{pending && previewNames(pending.products)}</div>
            <p>
              {isDelete
                ? "Toàn bộ phân loại, đánh giá và mục yêu thích liên quan cũng bị xóa vĩnh viễn. Không thể hoàn tác."
                : "Sản phẩm sẽ không còn xuất hiện trên cửa hàng cho tới khi bạn bật hiển thị lại."}
            </p>
          </div>
        }
        confirmLabel={isDelete ? "Xóa vĩnh viễn" : "Ẩn sản phẩm"}
        requireText={isDelete && multi ? "XÓA" : undefined}
        onConfirm={confirmPending}
      />
    </div>
  );
}
