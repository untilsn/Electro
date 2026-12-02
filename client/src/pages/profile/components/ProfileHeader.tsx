import UserAvatar from "@/components/common/UserAvatar";
import { useMyProfile } from "@/hooks/useProfile";
import { useAppSelector } from "@/redux/hooks";
import { selectUser } from "@/redux/slices/userSlice";
import { formatDate } from "@/utils/format";

/**
 * Chỉ hiển thị, không chỉnh sửa tại đây. Tên/email/avatar lấy từ Redux nên đổi ở form là cập nhật ngay;
 * ngày tham gia lấy từ hồ sơ đầy đủ (hiện sau khi tải xong).
 */
const ProfileHeader = () => {
  const user = useAppSelector(selectUser);
  const { data: profile } = useMyProfile();

  if (!user) return null;

  return (
    <div className="flex items-center gap-4 sm:gap-5">
      <UserAvatar
        src={user.avatar}
        name={user.name}
        className="size-16 text-2xl sm:size-20 sm:text-3xl"
      />

      <div className="min-w-0">
        <h1 className="truncate text-xl font-bold text-gray-800 sm:text-2xl">{user.name}</h1>
        <p className="truncate text-sm text-gray-600">{user.email}</p>
        {profile && (
          <p className="mt-1 text-xs text-gray-500">
            Thành viên từ {formatDate(profile.createdAt)}
          </p>
        )}
      </div>
    </div>
  );
};

export default ProfileHeader;
