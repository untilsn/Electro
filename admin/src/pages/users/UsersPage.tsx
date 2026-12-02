import { useCallback, useEffect, useMemo, useState } from "react";
import { Lock, LockOpen, MagnifyingGlass, Plus, UsersThree, X } from "@phosphor-icons/react";
import { Link, useSearchParams } from "react-router-dom";

import { userApi } from "@/api/userApi";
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
import UserAvatar from "@/components/common/UserAvatar";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import {
  parsePageSize,
  parsePositiveInt,
  parseStatusFilter,
  type StatusFilter,
} from "@/constants/tableConstant";
import { useBulkUserAction, useUsers, type UserBulkAction } from "@/hooks/useUsers";
import { useAppSelector } from "@/redux/hooks";
import { PATHS } from "@/routers/paths";
import type { AdminUser, UserListParams, UserRole, UserSortBy } from "@/types/user";
import { reportBulk } from "@/utils/bulk";
import type { ExportFormat } from "@/utils/exportData";
import { exportUsers } from "@/utils/exportUsers";
import { formatDate } from "@/utils/format";

import DeleteUserDialog from "./components/DeleteUserDialog";
import { LoginMethodBadge, UserRoleBadge, UserStatusBadge } from "./components/UserBadges";
import UserRowActions from "./components/UserRowActions";

const DEFAULT_SORT: { sortBy: UserSortBy; sortOrder: SortOrder } = {
  sortBy: "createdAt",
  sortOrder: "desc",
};

const SORT_OPTIONS: { value: string; label: string }[] = [
  { value: "createdAt:desc", label: "Mới tham gia nhất" },
  { value: "createdAt:asc", label: "Tham gia lâu nhất" },
  { value: "name:asc", label: "Tên A → Z" },
  { value: "name:desc", label: "Tên Z → A" },
  { value: "email:asc", label: "Email A → Z" },
  { value: "email:desc", label: "Email Z → A" },
  { value: "role:asc", label: "Quản trị viên trước" },
  { value: "role:desc", label: "Người dùng trước" },
  { value: "isBanned:desc", label: "Đã khóa trước" },
  { value: "isBanned:asc", label: "Đang hoạt động trước" },
];

const SORT_KEYS = new Set<string>(["name", "email", "role", "isBanned", "createdAt"]);

/** Bấm tiêu đề cột lần đầu: hướng mặc định hợp lý theo từng cột (ngày / khóa: mới, bị khóa trước) */
const FIRST_SORT_ORDER: Record<UserSortBy, SortOrder> = {
  name: "asc",
  email: "asc",
  role: "asc", // "admin" < "user" nên quản trị viên lên đầu
  isBanned: "desc",
  createdAt: "desc",
};

/** Tab trạng thái: dùng lại StatusTabs, "inactive" = đã khóa */
const STATUS_TABS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "Tất cả" },
  { value: "active", label: "Đang hoạt động" },
  { value: "inactive", label: "Đã khóa" },
];

const ROLE_FILTER_OPTIONS = [
  { value: "all", label: "Mọi vai trò" },
  { value: "user", label: "Người dùng" },
  { value: "admin", label: "Quản trị viên" },
];

const EMPTY_SET: ReadonlySet<string> = new Set();

const BULK_VERB = { ban: "khóa", unban: "mở khóa" } as const;

const statusToIsBanned = (status: StatusFilter): boolean | undefined =>
  status === "all" ? undefined : status === "inactive";

const parseRole = (value: string | null): UserRole | undefined =>
  value === "user" || value === "admin" ? value : undefined;

export default function UsersPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const selfId = useAppSelector((state) => state.user.profile?.id);

  // ---- Bộ lọc / sắp xếp / phân trang: URL là nguồn dữ liệu duy nhất (reload, chia sẻ link vẫn giữ nguyên)
  const page = parsePositiveInt(searchParams.get("page"), 1);
  const limit = parsePageSize(searchParams.get("limit"));
  const search = searchParams.get("q") ?? "";
  const status: StatusFilter = parseStatusFilter(searchParams.get("status"));
  const role = parseRole(searchParams.get("role"));
  const sortByParam = searchParams.get("sortBy") ?? "";
  const sortBy = (SORT_KEYS.has(sortByParam) ? sortByParam : DEFAULT_SORT.sortBy) as UserSortBy;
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

  const params: UserListParams = useMemo(
    () => ({ page, limit, search, role, isBanned: statusToIsBanned(status), sortBy, sortOrder }),
    [page, limit, search, role, status, sortBy, sortOrder],
  );

  const { data, isPending, isFetching, isError, error, refetch } = useUsers(params);
  const items = useMemo(() => data?.items ?? [], [data]);
  const pagination = data?.pagination;
  const summary = data?.summary;

  // Xóa / lọc làm trang hiện tại không còn dòng: lùi về trang cuối thực sự có dữ liệu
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
  const [deleteTarget, setDeleteTarget] = useState<AdminUser | null>(null);
  const [banConfirm, setBanConfirm] = useState(false);
  const bulk = useBulkUserAction();

  // Khóa hàng loạt chỉ áp dụng cho người dùng thường, không phải chính mình / quản trị viên (server từ chối)
  const lockableSelected = selectedItems.filter((item) => item.role !== "admin" && item.id !== selfId);
  const skippedOnBan = selectedItems.length - lockableSelected.length;

  const runBulk = async (action: UserBulkAction) => {
    const target = action === "ban" ? lockableSelected : selectedItems;
    const result = await bulk.mutateAsync({ ids: target.map((item) => item.id), action });
    reportBulk(result, BULK_VERB[action], "người dùng");
    clearSelection();
  };

  const handleExport = async (scope: ExportScope, format: ExportFormat) => {
    const rows =
      scope === "page"
        ? items
        : scope === "selected"
          ? selectedItems
          : await userApi.listAll({
              search,
              role,
              isBanned: params.isBanned,
              sortBy,
              sortOrder,
            });
    if (rows.length === 0) return 0;

    const scopeName = scope === "page" ? "trang-hien-tai" : scope === "selected" ? "da-chon" : "tat-ca";
    await exportUsers(rows, format, scopeName);
    return rows.length;
  };

  // ---- Sắp xếp
  const handleColumnSort = (key: string) => {
    const column = key as UserSortBy;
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

  const hasFilters = search !== "" || status !== "all" || role !== undefined;
  const clearFilters = () => patchParams({ q: undefined, status: undefined, role: undefined });

  // ---- Cột bảng
  const columns: DataTableColumn<AdminUser>[] = [
    {
      key: "name",
      header: "Người dùng",
      sortKey: "name",
      cell: (user) => (
        <div className="flex min-w-0 items-center gap-3">
          <UserAvatar src={user.avatar} name={user.name} className="size-11 text-base" />
          <div className="min-w-0">
            <Link
              to={PATHS.userDetail(user.id)}
              className="block max-w-full truncate rounded font-medium outline-none hover:text-primary focus-visible:ring-[3px] focus-visible:ring-ring/40"
            >
              {user.name}
              {user.id === selfId && (
                <span className="ml-2 text-xs font-normal text-muted-foreground">(Bạn)</span>
              )}
            </Link>
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: "phone",
      header: "Số điện thoại",
      hideBelow: "5xl",
      className: "whitespace-nowrap text-muted-foreground",
      cell: (user) => user.phone || <span className="text-muted-foreground/60">—</span>,
    },
    {
      key: "role",
      header: "Vai trò",
      sortKey: "role",
      cell: (user) => <UserRoleBadge role={user.role} />,
    },
    {
      key: "loginMethod",
      header: "Đăng nhập",
      hideBelow: "6xl",
      cell: (user) => <LoginMethodBadge method={user.loginMethod} />,
    },
    {
      key: "status",
      header: "Trạng thái",
      sortKey: "isBanned",
      cell: (user) => <UserStatusBadge isBanned={user.isBanned} />,
    },
    {
      key: "createdAt",
      header: "Ngày tham gia",
      sortKey: "createdAt",
      className: "whitespace-nowrap text-muted-foreground",
      cell: (user) => formatDate(user.createdAt),
    },
    {
      key: "actions",
      header: <span className="sr-only">Thao tác</span>,
      align: "right",
      cell: (user) => (
        <UserRowActions user={user} isSelf={user.id === selfId} onDelete={setDeleteTarget} />
      ),
    },
  ];

  const emptyState = hasFilters ? (
    <EmptyState
      icon={MagnifyingGlass}
      title="Không tìm thấy người dùng phù hợp"
      description="Thử đổi từ khóa hoặc bỏ bớt bộ lọc."
      action={
        <Button variant="outline" onClick={clearFilters}>
          <X /> Xóa bộ lọc
        </Button>
      }
    />
  ) : (
    <EmptyState
      icon={UsersThree}
      title="Chưa có người dùng nào"
      description="Người dùng đăng ký ở cửa hàng sẽ xuất hiện ở đây, hoặc bạn có thể tạo tài khoản thủ công."
      action={
        <Link to={PATHS.userCreate} className={buttonVariants()}>
          <Plus /> Thêm người dùng
        </Link>
      }
    />
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <StatusTabs
          value={status}
          filters={STATUS_TABS}
          counts={
            summary && { all: summary.total, active: summary.active, inactive: summary.banned }
          }
          onChange={(next) => patchParams({ status: next === "all" ? undefined : next })}
        />
        <div className="flex items-center gap-3">
          <ExportMenu
            unit="người dùng"
            pageCount={items.length}
            selectedCount={selectedItems.length}
            total={pagination?.total ?? 0}
            onExport={handleExport}
          />
          <Link to={PATHS.userCreate} className={buttonVariants()}>
            <Plus weight="bold" />
            Thêm người dùng
          </Link>
        </div>
      </div>

      <Card className="overflow-hidden p-0">
        <div className="flex flex-wrap items-center gap-3 p-4 sm:p-5">
          <SearchInput
            value={search}
            onSearch={handleSearch}
            placeholder="Tìm theo tên, email hoặc số điện thoại…"
            aria-label="Tìm người dùng"
          />

          <Select
            className="w-44"
            value={role ?? "all"}
            onValueChange={(next) => patchParams({ role: next === "all" ? undefined : next })}
            options={ROLE_FILTER_OPTIONS}
            aria-label="Lọc theo vai trò"
          />

          <div className="flex items-center gap-2">
            <Label htmlFor="user-sort" className="hidden font-normal text-muted-foreground sm:inline">
              Sắp xếp
            </Label>
            <Select
              id="user-sort"
              className="w-56"
              value={`${sortBy}:${sortOrder}`}
              onValueChange={handleSortSelect}
              options={SORT_OPTIONS}
              aria-label="Sắp xếp người dùng"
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
            title="Không tải được danh sách người dùng"
            error={error}
            onRetry={() => void refetch()}
          />
        ) : (
          <>
            <DataTable
              caption="Danh sách người dùng"
              columns={columns}
              rows={items}
              getRowId={(user) => user.id}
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
                unit="người dùng"
                onPageChange={(next) => patchParams({ page: next }, { keepPage: true })}
                onPageSizeChange={(size) => patchParams({ limit: size })}
              />
            )}
          </>
        )}
      </Card>

      <BulkActionBar
        count={selectedItems.length}
        unit="người dùng"
        disabled={bulk.isPending}
        showLabel="Mở khóa"
        hideLabel="Khóa"
        showIcon={LockOpen}
        hideIcon={Lock}
        onShow={() => void runBulk("unban")}
        onHide={() => setBanConfirm(true)}
        onClear={clearSelection}
      />

      {/* Modal cảnh báo: xóa một người dùng */}
      <DeleteUserDialog
        user={deleteTarget}
        isSelf={deleteTarget?.id === selfId}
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

      {/* Modal cảnh báo: khóa hàng loạt */}
      <ConfirmDialog
        open={banConfirm}
        onOpenChange={setBanConfirm}
        tone="warning"
        title={
          lockableSelected.length > 0
            ? `Khóa ${lockableSelected.length} tài khoản đã chọn?`
            : "Không có tài khoản nào khóa được"
        }
        description={
          <div className="space-y-2">
            {lockableSelected.length > 0 ? (
              <p>
                Những người này sẽ bị đăng xuất và không thể đăng nhập cho tới khi bạn mở khóa lại.
              </p>
            ) : (
              <p>Các dòng đã chọn đều là quản trị viên hoặc chính tài khoản của bạn.</p>
            )}
            {skippedOnBan > 0 && lockableSelected.length > 0 && (
              <p className="rounded-xl bg-warning/10 px-3 py-2 text-warning">
                {skippedOnBan} tài khoản là quản trị viên hoặc chính bạn nên sẽ được bỏ qua.
              </p>
            )}
          </div>
        }
        confirmLabel={lockableSelected.length > 0 ? "Khóa tài khoản" : "Đã hiểu"}
        onConfirm={() => (lockableSelected.length > 0 ? runBulk("ban") : undefined)}
      />
    </div>
  );
}
