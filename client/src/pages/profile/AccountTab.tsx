import { CircleNotch } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";
import { useMyProfile } from "@/hooks/useProfile";

import ChangePasswordForm from "./components/ChangePasswordForm";
import PersonalInfoForm from "./components/PersonalInfoForm";

/** Tab "Hồ sơ" (/profile/account): thông tin cá nhân + địa chỉ + avatar, bên dưới là đổi mật khẩu */
export default function AccountTab() {
  const { data: profile, isPending, isError, refetch } = useMyProfile();

  if (isPending) {
    return (
      <div role="status" aria-label="Đang tải" className="flex justify-center py-20">
        <CircleNotch className="size-8 animate-spin text-primary" />
      </div>
    );
  }

  if (isError) {
    return (
      <div role="alert" className="flex flex-col items-center gap-4 py-16 text-center">
        <p className="text-sm text-gray-600">Không thể tải thông tin tài khoản.</p>
        <Button variant="outline" onClick={() => refetch()}>
          Thử lại
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <PersonalInfoForm profile={profile} />

      <div className="border-t border-border pt-10">
        <ChangePasswordForm loginMethod={profile.loginMethod} />
      </div>
    </div>
  );
}
