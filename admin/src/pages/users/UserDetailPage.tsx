import { useState } from "react";
import { Info, PencilSimple, ShieldCheck, Trash } from "@phosphor-icons/react";
import { Link, useNavigate, useParams } from "react-router-dom";

import BackLink from "@/components/common/BackLink";
import UserAvatar from "@/components/common/UserAvatar";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Tooltip } from "@/components/ui/tooltip";
import { useUser } from "@/hooks/useUsers";
import { useAppSelector } from "@/redux/hooks";
import { PATHS } from "@/routers/paths";
import { formatDate, formatDateTime, formatNumber } from "@/utils/format";
import { formatUserAddress } from "@/utils/user";

import DeleteUserDialog from "./components/DeleteUserDialog";
import { LoginMethodBadge, UserRoleBadge, UserStatusBadge } from "./components/UserBadges";
import { UserPageError, UserPageSkeleton } from "./components/UserPageShell";

/** /users/:id – xem toàn bộ thông tin, là điểm xuất phát tới các trang sửa / đổi trạng thái */
export default function UserDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const selfId = useAppSelector((state) => state.user.profile?.id);
  const { data: user, isPending, error, refetch } = useUser(id);
  const [deleting, setDeleting] = useState(false);

  if (isPending || !user) {
    return (
      <div className="space-y-5">
        <BackLink to={PATHS.users}>Người dùng</BackLink>
        {isPending ? (
          <UserPageSkeleton />
        ) : (
          <UserPageError error={error} onRetry={() => void refetch()} />
        )}
      </div>
    );
  }

  const isSelf = user.id === selfId;
  const address = formatUserAddress(user.address);

  const stats = [
    { label: "Đánh giá sản phẩm", value: user.reviewCount },
    { label: "Sản phẩm yêu thích", value: user.wishlistCount ?? 0 },
    { label: "Mã giảm giá đã nhận", value: user.couponCount ?? 0 },
  ];

  const infoRows: { label: string; value: React.ReactNode }[] = [
    { label: "Email", value: user.email },
    {
      label: "Số điện thoại",
      value: user.phone || <span className="text-muted-foreground">Chưa cập nhật</span>,
    },
    { label: "Đăng nhập bằng", value: <LoginMethodBadge method={user.loginMethod} /> },
    { label: "Xác minh email", value: user.isAccountVerify ? "Đã xác minh" : "Chưa xác minh" },
    { label: "Vai trò", value: <UserRoleBadge role={user.role} /> },
    { label: "Ngày tham gia", value: formatDate(user.createdAt) },
    { label: "Cập nhật lần cuối", value: formatDateTime(user.updatedAt) },
  ];

  return (
    <div className="space-y-5">
      <BackLink to={PATHS.users}>Người dùng</BackLink>

      {isSelf && (
        <p
          role="status"
          className="flex items-start gap-2 rounded-2xl bg-primary/10 px-4 py-3 text-sm text-primary"
        >
          <Info className="mt-0.5 size-4 shrink-0" />
          Đây là tài khoản của bạn nên không thể tự khóa, đổi vai trò hoặc xóa.
        </p>
      )}

      <Card className="flex flex-col gap-6 sm:flex-row sm:items-start">
        <UserAvatar src={user.avatar} name={user.name} className="size-24 text-3xl" />

        <div className="min-w-0 flex-1 space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-2xl font-semibold">{user.name}</h2>
            <UserStatusBadge isBanned={user.isBanned} />
            <UserRoleBadge role={user.role} />
          </div>
          <p className="text-sm text-muted-foreground">{user.email}</p>
          <p className="text-sm text-muted-foreground">
            {user.phone || "Chưa có số điện thoại"}
          </p>
        </div>

        <div className="flex flex-wrap gap-2 sm:flex-col sm:items-stretch">
          <Link to={PATHS.userEdit(user.id)} className={buttonVariants()}>
            <PencilSimple /> Sửa thông tin
          </Link>

          {isSelf ? (
            <Tooltip content="Không thể đổi trạng thái của chính mình" side="left">
              <span className="inline-flex">
                <Button variant="outline" disabled className="w-full">
                  <ShieldCheck /> Trạng thái &amp; vai trò
                </Button>
              </span>
            </Tooltip>
          ) : (
            <Link
              to={PATHS.userStatus(user.id)}
              className={buttonVariants({ variant: "outline" })}
            >
              <ShieldCheck /> Trạng thái &amp; vai trò
            </Link>
          )}

          <Button
            variant="outline"
            className="text-danger hover:bg-danger/10 hover:text-danger"
            onClick={() => setDeleting(true)}
          >
            <Trash /> Xóa người dùng
          </Button>
        </div>
      </Card>

      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <Card key={stat.label} className="p-5">
            <dt className="text-sm text-muted-foreground">{stat.label}</dt>
            <dd className="mt-1 text-3xl font-semibold">{formatNumber(stat.value)}</dd>
          </Card>
        ))}
      </dl>

      <div className="grid items-start gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Thông tin tài khoản</CardTitle>
          </CardHeader>
          <dl className="divide-y divide-border/60 text-sm">
            {infoRows.map((row) => (
              <div key={row.label} className="flex items-center justify-between gap-4 py-3">
                <dt className="text-muted-foreground">{row.label}</dt>
                <dd className="min-w-0 text-right font-medium break-words">{row.value}</dd>
              </div>
            ))}
          </dl>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Địa chỉ</CardTitle>
          </CardHeader>
          {address ? (
            <p className="text-sm leading-relaxed">{address}</p>
          ) : (
            <p className="text-sm text-muted-foreground">
              Người dùng chưa cập nhật địa chỉ trong trang cá nhân.
            </p>
          )}
        </Card>
      </div>

      <DeleteUserDialog
        user={deleting ? user : null}
        isSelf={isSelf}
        onClose={() => setDeleting(false)}
        onDeleted={() => navigate(PATHS.users, { replace: true })}
      />
    </div>
  );
}
