import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowCounterClockwise,
  CheckCircle,
  Copy,
  DotsThreeVertical,
  MagnifyingGlass,
  Newspaper,
  PencilSimple,
  Plus,
  Star,
  Trash,
  X,
} from "@phosphor-icons/react";
import toast from "react-hot-toast";
import { Link, useSearchParams } from "react-router-dom";

import { blogApi } from "@/api/blogApi";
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
import UserAvatar from "@/components/common/UserAvatar";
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
  BLOG_FEATURED_FILTER_OPTIONS,
  BLOG_FIRST_SORT_ORDER,
  BLOG_SORT_KEYS,
  BLOG_SORT_OPTIONS,
  BLOG_STATE_META,
  BLOG_STATUS_FILTERS,
  getBlogState,
} from "@/constants/blogConstant";
import {
  parsePageSize,
  parsePositiveInt,
  parseStatusFilter,
  type StatusFilter,
} from "@/constants/tableConstant";
import {
  useBlogCounts,
  useBlogs,
  useBulkBlogStatus,
  useBulkDeleteBlogs,
  useDeleteBlog,
  useSetBlogFeatured,
  useSetBlogStatus,
} from "@/hooks/useBlogs";
import { cn } from "@/lib/utils";
import { PATHS } from "@/routers/paths";
import type { Blog, BlogListParams, BlogSortBy, BlogStatus } from "@/types/blog";
import { reportBulk } from "@/utils/bulk";
import { getErrorMessage } from "@/utils/error";
import type { ExportFormat } from "@/utils/exportData";
import { exportBlogs } from "@/utils/exportBlogs";
import { formatDate, formatDateTime } from "@/utils/format";

const DEFAULT_SORT: { sortBy: BlogSortBy; sortOrder: SortOrder } = {
  sortBy: "createdAt",
  sortOrder: "desc",
};

const EMPTY_SET: ReadonlySet<string> = new Set();
const MAX_TAGS_SHOWN = 3;

/** active -> published, inactive -> draft (cùng kiểu `StatusFilter` với các trang khác) */
const statusToBlogStatus = (status: StatusFilter): BlogStatus | undefined =>
  status === "all" ? undefined : status === "active" ? "published" : "draft";

export default function BlogsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  // ---- Bộ lọc / sắp xếp / phân trang: URL là nguồn dữ liệu duy nhất (reload, chia sẻ link vẫn giữ nguyên)
  const page = parsePositiveInt(searchParams.get("page"), 1);
  const limit = parsePageSize(searchParams.get("limit"));
  const search = searchParams.get("q") ?? "";
  const status: StatusFilter = parseStatusFilter(searchParams.get("status"));
  const featuredOnly = searchParams.get("featured") === "1";
  const sortByParam = searchParams.get("sortBy") ?? "";
  const sortBy = (
    BLOG_SORT_KEYS.has(sortByParam) ? sortByParam : DEFAULT_SORT.sortBy
  ) as BlogSortBy;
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

  const params: BlogListParams = useMemo(
    () => ({
      page,
      limit,
      search,
      status: statusToBlogStatus(status),
      isFeatured: featuredOnly ? true : undefined,
      sortBy,
      sortOrder,
    }),
    [page, limit, search, status, featuredOnly, sortBy, sortOrder],
  );

  const { data, isPending, isFetching, isError, error, refetch } = useBlogs(params);
  const items = useMemo(() => data?.items ?? [], [data]);
  const pagination = data?.pagination;

  const counts = useBlogCounts({ search, isFeatured: featuredOnly ? true : undefined });

  // Xóa / lọc hết ở trang cuối -> trang đó không còn dòng nào: lùi về trang cuối thực sự có dữ liệu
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

  // ---- Thao tác
  const setBlogStatus = useSetBlogStatus();
  const setBlogFeatured = useSetBlogFeatured();
  const deleteBlog = useDeleteBlog();
  const bulkStatus = useBulkBlogStatus();
  const bulkDelete = useBulkDeleteBlogs();

  const [deleteTarget, setDeleteTarget] = useState<Blog | null>(null);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [unpublishTarget, setUnpublishTarget] = useState<Blog | null>(null);

  const changeStatus = async (blog: Blog, next: BlogStatus) => {
    try {
      await setBlogStatus.mutateAsync({ id: blog.id, status: next });
      toast.success(
        next === "published" ? "Đã xuất bản bài viết" : "Đã chuyển bài viết về bản nháp",
      );
    } catch (err) {
      toast.error(getErrorMessage(err));
      throw err; // giữ modal mở (nếu có) để thử lại hoặc hủy
    }
  };

  const toggleFeatured = async (blog: Blog) => {
    try {
      await setBlogFeatured.mutateAsync({ id: blog.id, isFeatured: !blog.isFeatured });
      toast.success(blog.isFeatured ? "Đã bỏ nổi bật bài viết" : "Đã đánh dấu bài viết nổi bật");
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteBlog.mutateAsync(deleteTarget.id);
      toast.success("Đã xóa bài viết");
      setSelection((prev) => {
        const ids = new Set(prev.ids);
        ids.delete(deleteTarget.id);
        return { scope: prev.scope, ids };
      });
    } catch (err) {
      toast.error(getErrorMessage(err));
      throw err;
    }
  };

  const runBulkStatus = async (next: BlogStatus) => {
    const ids = selectedItems.map((item) => item.id);
    const result = await bulkStatus.mutateAsync({ ids, status: next });
    reportBulk(result, next === "published" ? "xuất bản" : "chuyển về nháp", "bài viết");
    clearSelection();
  };

  const runBulkDelete = async () => {
    const ids = selectedItems.map((item) => item.id);
    const result = await bulkDelete.mutateAsync(ids);
    reportBulk(result, "xóa", "bài viết");
    clearSelection();
  };

  const copySlug = async (blog: Blog) => {
    try {
      await navigator.clipboard.writeText(blog.slug);
      toast.success("Đã sao chép slug");
    } catch {
      toast.error("Không thể sao chép slug");
    }
  };

  const handleExport = async (scope: ExportScope, format: ExportFormat) => {
    const rows =
      scope === "page"
        ? items
        : scope === "selected"
          ? selectedItems
          : await blogApi.listAll({
              search,
              status: params.status,
              isFeatured: params.isFeatured,
              sortBy,
              sortOrder,
            });
    if (rows.length === 0) return 0;

    const scopeName =
      scope === "page" ? "trang-hien-tai" : scope === "selected" ? "da-chon" : "tat-ca";
    await exportBlogs(rows, format, scopeName);
    return rows.length;
  };

  // ---- Sắp xếp
  const handleColumnSort = (key: string) => {
    const column = key as BlogSortBy;
    patchParams({
      sortBy: column,
      sortOrder:
        column === sortBy ? (sortOrder === "asc" ? "desc" : "asc") : BLOG_FIRST_SORT_ORDER[column],
    });
  };

  const handleSortSelect = (value: string) => {
    const [by, order] = value.split(":");
    patchParams({ sortBy: by, sortOrder: order });
  };

  const hasFilters = search !== "" || status !== "all" || featuredOnly;
  const clearFilters = () => patchParams({ q: undefined, status: undefined, featured: undefined });

  // ---- Cột bảng
  const columns: DataTableColumn<Blog>[] = [
    {
      key: "title",
      header: "Bài viết",
      sortKey: "title",
      cell: (blog) => (
        <div className="flex min-w-0 items-center gap-3">
          <ImageThumb
            src={blog.thumbnail}
            alt=""
            className="h-12 w-[4.5rem] rounded-xl"
            fallbackIcon={Newspaper}
          />
          <div className="min-w-0">
            <Link
              to={PATHS.blogEdit(blog.id)}
              className="line-clamp-1 rounded font-semibold outline-none hover:text-primary focus-visible:ring-[3px] focus-visible:ring-ring/40"
            >
              {blog.title}
            </Link>
            <p className="max-w-80 truncate text-xs text-muted-foreground">{blog.excerpt}</p>
          </div>
        </div>
      ),
    },
    {
      key: "author",
      header: "Tác giả",
      hideBelow: "5xl",
      cell: (blog) =>
        blog.author ? (
          <div className="flex items-center gap-2">
            <UserAvatar
              src={blog.author.avatar}
              name={blog.author.name}
              className="size-7 text-xs"
            />
            <span className="max-w-32 truncate text-sm">{blog.author.name}</span>
          </div>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
    {
      key: "tags",
      header: "Tags",
      hideBelow: "6xl",
      cell: (blog) =>
        blog.tags.length === 0 ? (
          <span className="text-muted-foreground">—</span>
        ) : (
          <div className="flex max-w-56 flex-wrap gap-1">
            {blog.tags.slice(0, MAX_TAGS_SHOWN).map((tag) => (
              <Badge key={tag} variant="primary">
                {tag}
              </Badge>
            ))}
            {blog.tags.length > MAX_TAGS_SHOWN && (
              <Badge>+{blog.tags.length - MAX_TAGS_SHOWN}</Badge>
            )}
          </div>
        ),
    },
    {
      key: "featured",
      header: "Nổi bật",
      hideBelow: "4xl",
      align: "center",
      cell: (blog) => (
        <Tooltip content={blog.isFeatured ? "Bỏ nổi bật" : "Đánh dấu nổi bật"} side="top">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-pressed={blog.isFeatured}
            aria-label={
              blog.isFeatured
                ? `Bỏ nổi bật bài ${blog.title}`
                : `Đánh dấu nổi bật bài ${blog.title}`
            }
            disabled={setBlogFeatured.isPending}
            onClick={() => void toggleFeatured(blog)}
          >
            <Star
              className={cn("size-5", blog.isFeatured ? "text-warning" : "text-muted-foreground")}
              weight={blog.isFeatured ? "fill" : "regular"}
            />
          </Button>
        </Tooltip>
      ),
    },
    {
      key: "status",
      header: "Trạng thái",
      cell: (blog) => {
        const meta = BLOG_STATE_META[getBlogState(blog)];
        return (
          <Badge variant={meta.tone}>
            <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
            {meta.label}
          </Badge>
        );
      },
    },
    {
      key: "publishedAt",
      header: "Xuất bản",
      sortKey: "publishedAt",
      className: "whitespace-nowrap",
      cell: (blog) =>
        blog.publishedAt ? (
          <span title={formatDateTime(blog.publishedAt)}>{formatDate(blog.publishedAt)}</span>
        ) : (
          <span className="text-muted-foreground">Chưa xuất bản</span>
        ),
    },
    {
      key: "createdAt",
      header: "Ngày tạo",
      hideBelow: "6xl",
      sortKey: "createdAt",
      className: "whitespace-nowrap",
      cell: (blog) => formatDate(blog.createdAt),
    },
    {
      key: "actions",
      header: <span className="sr-only">Thao tác</span>,
      align: "right",
      cell: (blog) => (
        <div className="flex items-center justify-end gap-1">
          <Tooltip content="Sửa bài viết" side="top">
            <Link
              to={PATHS.blogEdit(blog.id)}
              aria-label={`Sửa bài ${blog.title}`}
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
                aria-label={`Thêm thao tác cho bài ${blog.title}`}
              >
                <DotsThreeVertical className="size-5" weight="bold" />
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent className="min-w-56">
              <DropdownMenuItem asChild>
                <Link to={PATHS.blogEdit(blog.id)}>
                  <PencilSimple /> Sửa bài viết
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => void copySlug(blog)}>
                <Copy /> Sao chép slug
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => void toggleFeatured(blog)}>
                <Star /> {blog.isFeatured ? "Bỏ nổi bật" : "Đánh dấu nổi bật"}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              {blog.status === "published" ? (
                <DropdownMenuItem onSelect={() => setUnpublishTarget(blog)}>
                  <ArrowCounterClockwise /> Chuyển về bản nháp
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem onSelect={() => void changeStatus(blog, "published")}>
                  <CheckCircle /> Xuất bản
                </DropdownMenuItem>
              )}
              <DropdownMenuItem danger onSelect={() => setDeleteTarget(blog)}>
                <Trash /> Xóa bài viết
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ),
    },
  ];

  const emptyState = hasFilters ? (
    <EmptyState
      icon={MagnifyingGlass}
      title="Không tìm thấy bài viết phù hợp"
      description="Thử đổi từ khóa hoặc bỏ bớt bộ lọc."
      action={
        <Button variant="outline" onClick={clearFilters}>
          <X /> Xóa bộ lọc
        </Button>
      }
    />
  ) : (
    <EmptyState
      icon={Newspaper}
      title="Chưa có bài viết nào"
      description="Viết bài đầu tiên để chia sẻ tin tức và kiến thức tới khách hàng."
      action={
        <Link to={PATHS.blogCreate} className={buttonVariants()}>
          <Plus /> Viết bài mới
        </Link>
      }
    />
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <StatusTabs
          value={status}
          filters={BLOG_STATUS_FILTERS}
          counts={counts && { all: counts.all, active: counts.published, inactive: counts.draft }}
          onChange={(next) => patchParams({ status: next === "all" ? undefined : next })}
        />
        <div className="flex items-center gap-3">
          <ExportMenu
            unit="bài viết"
            pageCount={items.length}
            selectedCount={selectedItems.length}
            total={pagination?.total ?? 0}
            onExport={handleExport}
          />
          <Link to={PATHS.blogCreate} className={buttonVariants()}>
            <Plus weight="bold" />
            Viết bài mới
          </Link>
        </div>
      </div>

      <Card className="overflow-hidden p-0">
        <div className="flex flex-wrap items-center gap-3 p-4 sm:p-5">
          <SearchInput
            value={search}
            onSearch={handleSearch}
            placeholder="Tìm theo tiêu đề bài viết…"
            aria-label="Tìm bài viết"
          />

          <Select
            className="w-48"
            value={featuredOnly ? "featured" : "all"}
            onValueChange={(value) =>
              patchParams({ featured: value === "featured" ? "1" : undefined })
            }
            options={BLOG_FEATURED_FILTER_OPTIONS}
            aria-label="Lọc bài viết nổi bật"
          />

          <div className="flex items-center gap-2">
            <Label
              htmlFor="blog-sort"
              className="hidden font-normal text-muted-foreground sm:inline"
            >
              Sắp xếp
            </Label>
            <Select
              id="blog-sort"
              className="w-48"
              value={`${sortBy}:${sortOrder}`}
              onValueChange={handleSortSelect}
              options={BLOG_SORT_OPTIONS}
              aria-label="Sắp xếp bài viết"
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
            title="Không tải được danh sách bài viết"
            error={error}
            onRetry={() => void refetch()}
          />
        ) : (
          <>
            <DataTable
              caption="Danh sách bài viết"
              columns={columns}
              rows={items}
              getRowId={(blog) => blog.id}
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
                unit="bài viết"
                onPageChange={(next) => patchParams({ page: next }, { keepPage: true })}
                onPageSizeChange={(size) => patchParams({ limit: size })}
              />
            )}
          </>
        )}
      </Card>

      <BulkActionBar
        count={selectedItems.length}
        unit="bài viết"
        disabled={bulkStatus.isPending || bulkDelete.isPending}
        showLabel="Xuất bản"
        hideLabel="Về bản nháp"
        showIcon={CheckCircle}
        hideIcon={ArrowCounterClockwise}
        onShow={() => void runBulkStatus("published")}
        onHide={() => void runBulkStatus("draft")}
        onDelete={() => setBulkDeleteOpen(true)}
        onClear={clearSelection}
      />

      {/* Modal: chuyển một bài về bản nháp (khách không còn xem được) */}
      <ConfirmDialog
        open={unpublishTarget !== null}
        onOpenChange={(open) => !open && setUnpublishTarget(null)}
        tone="warning"
        title={`Chuyển “${unpublishTarget?.title ?? ""}” về bản nháp?`}
        description="Bài viết sẽ không còn hiển thị với khách hàng. Bạn có thể xuất bản lại bất cứ lúc nào."
        confirmLabel="Chuyển về nháp"
        onConfirm={() => (unpublishTarget ? changeStatus(unpublishTarget, "draft") : undefined)}
      />

      {/* Modal: xóa một bài */}
      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        tone="danger"
        title={`Xóa bài viết “${deleteTarget?.title ?? ""}”?`}
        description="Bài viết và ảnh đại diện sẽ bị xóa vĩnh viễn, không thể khôi phục. Nếu chỉ muốn ẩn bài, hãy chuyển về bản nháp."
        confirmLabel="Xóa bài viết"
        onConfirm={confirmDelete}
      />

      {/* Modal: xóa hàng loạt */}
      <ConfirmDialog
        open={bulkDeleteOpen}
        onOpenChange={setBulkDeleteOpen}
        tone="danger"
        title={`Xóa ${selectedItems.length} bài viết đã chọn?`}
        description="Các bài viết và ảnh đại diện sẽ bị xóa vĩnh viễn, không thể khôi phục."
        confirmLabel="Xóa bài viết"
        onConfirm={runBulkDelete}
      />
    </div>
  );
}
