import { Outlet } from "react-router-dom";

import { Logo } from "@/components/common/logo";

/**
 * Khung chung cho các trang đăng nhập / đăng ký / OTP / quên mật khẩu:
 * nền gradient nhiều lớp + thẻ trắng ở giữa. Trang con render vào <Outlet />.
 */
export default function AuthLayout() {
  return (
    <div className="relative isolate overflow-hidden bg-linear-to-br from-[#fff7e0] via-[#ffe4b8] to-[#ffc9a8] py-10 sm:py-14">
      {/* Các đốm sáng mờ tạo chiều sâu cho gradient */}
      <div
        aria-hidden="true"
        className="absolute -top-32 -left-24 -z-10 size-112 rounded-full bg-primary/50 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="absolute top-1/3 -right-32 -z-10 size-120 rounded-full bg-danger/30 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-40 left-1/4 -z-10 size-104 rounded-full bg-white/60 blur-3xl"
      />

      <div className="container flex justify-center">
        <div className="w-full max-w-105 bg-white p-6 shadow-card sm:px-8 sm:py-7">
          {/* Logo ~147 x 28px (viewBox gốc 220 x 42) */}
          <div className="mb-6">
            <Logo variant="dark" className="h-7 sm:h-7" />
          </div>
          <Outlet />
        </div>
      </div>
    </div>
  );
}
