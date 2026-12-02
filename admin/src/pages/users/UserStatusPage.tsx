import { useState } from "react";
import { CircleNotch, FloppyDisk, Info } from "@phosphor-icons/react";
import toast from "react-hot-toast";
import { Link, useNavigate, useParams } from "react-router-dom";

import BackLink from "@/components/common/BackLink";
import ConfirmDialog from "@/components/common/ConfirmDialog";
import Field from "@/components/common/Field";
import SwitchField from "@/components/common/SwitchField";
import UserAvatar from "@/components/common/UserAvatar";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { useSetUserBanned, useSetUserRole, useUser } from "@/hooks/useUsers";
import { useAppSelector } from "@/redux/hooks";
import { PATHS } from "@/routers/paths";
import type { UserRole } from "@/types/user";
import { getErrorMessage } from "@/utils/error";
import { ROLE_LABEL } from "@/utils/user";

import { UserRoleBadge, UserStatusBadge } from "./components/UserBadges";
import { UserPageError, UserPageSkeleton } from "./components/UserPageShell";

const ROLE_OPTIONS = (Object.keys(ROLE_LABEL) as UserRole[]).map((role) => ({
  value: role,
  label: ROLE_LABEL[role],
}));

/**
 * /users/:id/status – khóa / mở khóa tài khoản và đổi vai trò (trang riêng, không modal).
 * Hành động rủi ro (khóa tài khoản, cấp quyền quản trị) có modal cảnh báo trước khi lưu.
 */
export default function UserStatusPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const selfId = useAppSelector((state) => state.user.profile?.id);
  const { data: user, isPending, error, refetch } = useUser(id);
  const setBanned = useSetUserBanned();
  const setRole = useSetUserRole();

  // null = chưa đổi gì (đang theo trạng thái hiện tại của người dùng)
  const [chosenActive, setChosenActive] = useState<boolean | null>(null);
  const [chosenRole, setChosenRole] = useState<UserRole | null>(null);
  const [confirming, setConfirming] = useState(false);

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

  const detailPath = PATHS.userDetail(user.id);
  const isSelf = user.id === selfId;

  if (isSelf) {
    return (
      <div className="space-y-5">
        <BackLink to={detailPath}>{user.name}</BackLink>
        <Card className="mx-auto flex max-w-2xl items-start gap-3 text-sm">
          <Info className="mt-0.5 size-5 shrink-0 text-primary" />
          <div className="space-y-3">
            <p>
              Bạn không thể tự khóa hoặc đổi vai trò của chính mình, vì có thể làm mất quyền truy
              cập trang quản trị.
            </p>
            <Link to={detailPath} className={buttonVariants({ variant: "outline" })}>
              Quay lại
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  const active = chosenActive ?? !user.isBanned;
  const role = chosenRole ?? user.role;
  const activeChanged = active !== !user.isBanned;
  const roleChanged = role !== user.role;
  const changed = activeChanged || roleChanged;

  // Server không cho khóa tài khoản quản trị -> chặn ngay từ form (kể cả khi đang chọn hạ quyền xuống rồi lại khóa thì hợp lệ)
  const adminBanConflict = !active && role === "admin";
  const willBan = activeChanged && !active;
  const willPromote = roleChanged && role === "admin";
  const needsConfirm = willBan || willPromote;

  const save = async () => {
    try {
      // Thứ tự bắt buộc để không vi phạm luật server: hạ quyền -> đổi khóa -> cấp quyền
      if (roleChanged && role === "user") await setRole.mutateAsync({ id: user.id, role });
      if (activeChanged) await setBanned.mutateAsync({ id: user.id, isBanned: !active });
      if (roleChanged && role === "admin") await setRole.mutateAsync({ id: user.id, role });

      toast.success("Đã cập nhật trạng thái và vai trò");
      navigate(detailPath, { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err));
      throw err; // giữ modal mở để thử lại hoặc hủy
    }
  };

  const handleSave = () => {
    if (needsConfirm) setConfirming(true);
    else void save().catch(() => undefined);
  };

  const pending = setBanned.isPending || setRole.isPending;

  return (
    <div className="space-y-5">
      <BackLink to={detailPath}>{user.name}</BackLink>

      <Card className="mx-auto max-w-2xl space-y-6">
        <div className="flex items-center gap-4">
          <UserAvatar src={user.avatar} name={user.name} className="size-14 text-xl" />
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-lg font-semibold">{user.name}</h2>
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          </div>
          <div className="space-y-1.5 text-right text-xs text-muted-foreground">
            Hiện tại
            <div className="flex flex-col items-end gap-1">
              <UserStatusBadge isBanned={user.isBanned} />
              <UserRoleBadge role={user.role} />
            </div>
          </div>
        </div>

        <div className="space-y-4 border-t border-border pt-5">
          <CardHeader className="mb-0">
            <CardTitle className="text-base">Trạng thái tài khoản</CardTitle>
          </CardHeader>
          <SwitchField
            variant="card"
            title={active ? "Được phép đăng nhập" : "Đã khóa"}
            description={
              active
                ? "Người dùng đăng nhập, mua hàng và đánh giá bình thường."
                : "Người dùng bị đăng xuất và không thể đăng nhập nữa. Dữ liệu vẫn được giữ nguyên."
            }
            checked={active}
            onCheckedChange={setChosenActive}
          />
        </div>

        <div className="space-y-4 border-t border-border pt-5">
          <CardHeader className="mb-0">
            <CardTitle className="text-base">Vai trò</CardTitle>
          </CardHeader>
          <Field
            htmlFor="user-role"
            hint={
              role === "admin"
                ? "Quản trị viên có toàn quyền trên trang quản trị."
                : "Người dùng chỉ mua hàng, không vào được trang quản trị."
            }
          >
            <Select
              id="user-role"
              value={role}
              onValueChange={(next) => setChosenRole(next as UserRole)}
              options={ROLE_OPTIONS}
              aria-label="Vai trò"
            />
          </Field>
        </div>

        {adminBanConflict && (
          <p role="alert" className="rounded-xl bg-danger/10 px-4 py-3 text-sm text-danger">
            Không thể khóa tài khoản quản trị. Hãy chọn vai trò “{ROLE_LABEL.user}” nếu muốn khóa.
          </p>
        )}
        {!adminBanConflict && willBan && (
          <p role="status" className="rounded-xl bg-warning/10 px-4 py-3 text-sm text-warning">
            Tài khoản sẽ bị khóa ngay sau khi lưu. Bạn có thể mở khóa lại bất cứ lúc nào.
          </p>
        )}
        {!adminBanConflict && willPromote && (
          <p role="status" className="rounded-xl bg-warning/10 px-4 py-3 text-sm text-warning">
            Người này sẽ vào được trang quản trị và quản lý toàn bộ dữ liệu cửa hàng.
          </p>
        )}

        <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-5">
          <Link to={detailPath} className={buttonVariants({ variant: "outline" })}>
            Hủy
          </Link>
          <Button disabled={!changed || adminBanConflict || pending} onClick={handleSave}>
            {pending ? <CircleNotch className="animate-spin" /> : <FloppyDisk weight="bold" />}
            Lưu thay đổi
          </Button>
        </div>
      </Card>

      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        tone="warning"
        title={
          willBan && willPromote
            ? "Khóa tài khoản và cấp quyền quản trị?"
            : willBan
              ? `Khóa tài khoản “${user.name}”?`
              : `Cấp quyền quản trị cho “${user.name}”?`
        }
        description={
          <div className="space-y-2">
            {willBan && (
              <p>
                Người dùng sẽ bị đăng xuất và không thể đăng nhập cho tới khi bạn mở khóa lại.
                {user.reviewCount > 0 &&
                  ` Các đánh giá (${user.reviewCount}) của họ vẫn hiển thị ở cửa hàng.`}
              </p>
            )}
            {willPromote && (
              <p>
                Quản trị viên có thể xem và sửa sản phẩm, danh mục, mã giảm giá, người dùng... Chỉ
                cấp cho người bạn tin tưởng.
              </p>
            )}
          </div>
        }
        confirmLabel={willBan && !willPromote ? "Khóa tài khoản" : "Xác nhận lưu"}
        onConfirm={save}
      />
    </div>
  );
}
