import BackLink from "@/components/common/BackLink";
import { PATHS } from "@/routers/paths";

import UserForm from "./components/UserForm";

/** /users/create – admin tạo tài khoản mới (đã xác minh, đăng nhập được ngay) */
export default function UserCreatePage() {
  return (
    <div className="space-y-5">
      <BackLink to={PATHS.users}>Người dùng</BackLink>
      <UserForm mode="create" />
    </div>
  );
}
