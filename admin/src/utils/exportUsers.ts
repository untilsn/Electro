import type { AdminUser } from "@/types/user";
import { exportFilename, exportTable, type ExportCell, type ExportFormat } from "@/utils/exportData";
import { formatDate } from "@/utils/format";
import { formatUserAddress, LOGIN_METHOD_LABEL, ROLE_LABEL } from "@/utils/user";

const HEADERS = [
  "STT",
  "Họ và tên",
  "Email",
  "Số điện thoại",
  "Vai trò",
  "Đăng nhập bằng",
  "Đã xác minh email",
  "Trạng thái",
  "Địa chỉ",
  "Ngày tham gia",
  "Cập nhật lần cuối",
];

const toRow = (user: AdminUser, index: number): ExportCell[] => [
  index + 1,
  user.name,
  user.email,
  user.phone,
  ROLE_LABEL[user.role],
  LOGIN_METHOD_LABEL[user.loginMethod],
  user.isAccountVerify,
  user.isBanned ? "Đã khóa" : "Đang hoạt động",
  formatUserAddress(user.address),
  formatDate(user.createdAt),
  formatDate(user.updatedAt),
];

export const exportUsers = (users: AdminUser[], format: ExportFormat, scope: string) =>
  exportTable({
    filename: exportFilename("nguoi-dung", scope),
    format,
    sheetName: "Người dùng",
    headers: HEADERS,
    rows: users.map(toRow),
    // JSON: không kèm avatar / id nội bộ, giữ đúng những gì admin cần
    json: users.map((user) => ({
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      loginMethod: user.loginMethod,
      isAccountVerify: user.isAccountVerify,
      isBanned: user.isBanned,
      address: formatUserAddress(user.address),
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    })),
  });
