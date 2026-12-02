import { useParams } from "react-router-dom";

import BackLink from "@/components/common/BackLink";
import { useUser } from "@/hooks/useUsers";
import { PATHS } from "@/routers/paths";

import UserForm from "./components/UserForm";
import { UserPageError, UserPageSkeleton } from "./components/UserPageShell";

/** /users/:id/edit – sửa tên, số điện thoại, đặt lại mật khẩu (khóa và vai trò đổi ở trang riêng) */
export default function UserEditPage() {
  const { id } = useParams();
  const { data: user, isPending, error, refetch } = useUser(id);

  return (
    <div className="space-y-5">
      <BackLink to={id ? PATHS.userDetail(id) : PATHS.users}>
        {user ? user.name : "Người dùng"}
      </BackLink>

      {isPending ? (
        <UserPageSkeleton />
      ) : !user ? (
        <UserPageError error={error} onRetry={() => void refetch()} />
      ) : (
        <UserForm key={user.id} mode="edit" user={user} />
      )}
    </div>
  );
}
