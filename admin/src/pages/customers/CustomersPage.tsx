import { UsersThree } from "@phosphor-icons/react";

import ComingSoon from "@/components/common/ComingSoon";

export default function CustomersPage() {
  return (
    <ComingSoon
      icon={UsersThree}
      title="Quản lý khách hàng"
      description="Cần thêm router admin cho người dùng (xem, khóa/mở khóa) ở server."
    />
  );
}
