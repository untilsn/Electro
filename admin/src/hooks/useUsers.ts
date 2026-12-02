import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { userApi } from "@/api/userApi";
import type { UserCreatePayload, UserListParams, UserRole, UserUpdatePayload } from "@/types/user";
import { runBulk } from "@/utils/bulk";
import { invalidateAfterDelete } from "@/utils/query";

export const userKeys = {
  all: ["admin", "users"] as const,
  list: (params: UserListParams) => [...userKeys.all, "list", params] as const,
  detail: (id: string) => [...userKeys.all, "detail", id] as const,
};

export const useUsers = (params: UserListParams) =>
  useQuery({
    queryKey: userKeys.list(params),
    queryFn: () => userApi.list(params),
    placeholderData: keepPreviousData, // đổi trang/sắp xếp: giữ dữ liệu cũ, không nháy trắng
  });

export const useUser = (id: string | undefined) =>
  useQuery({
    queryKey: userKeys.detail(id ?? ""),
    queryFn: () => userApi.get(id!),
    enabled: Boolean(id),
  });

/** Sau mọi thay đổi: làm mới danh sách + chi tiết (kể cả số liệu thống kê ở các tab) */
const useInvalidateUsers = () => {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: userKeys.all });
};

export const useCreateUser = () => {
  const invalidate = useInvalidateUsers();
  return useMutation({
    mutationFn: (payload: UserCreatePayload) => userApi.create(payload),
    onSuccess: invalidate,
  });
};

export const useUpdateUser = (id: string) => {
  const invalidate = useInvalidateUsers();
  return useMutation({
    mutationFn: (payload: UserUpdatePayload) => userApi.update(id, payload),
    onSuccess: invalidate,
  });
};

export const useSetUserBanned = () => {
  const invalidate = useInvalidateUsers();
  return useMutation({
    mutationFn: ({ id, isBanned }: { id: string; isBanned: boolean }) =>
      userApi.setBanned(id, isBanned),
    onSuccess: invalidate,
  });
};

export const useSetUserRole = () => {
  const invalidate = useInvalidateUsers();
  return useMutation({
    mutationFn: ({ id, role }: { id: string; role: UserRole }) => userApi.setRole(id, role),
    onSuccess: invalidate,
  });
};

export const useDeleteUser = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => userApi.remove(id),
    onSuccess: (_data, id) => invalidateAfterDelete(queryClient, userKeys.all, id),
  });
};

export type UserBulkAction = "ban" | "unban";

/** Server chưa có API hàng loạt -> gọi từng người dùng song song, gom kết quả thành công / thất bại */
export const useBulkUserAction = () => {
  const invalidate = useInvalidateUsers();
  return useMutation({
    mutationFn: ({ ids, action }: { ids: string[]; action: UserBulkAction }) =>
      runBulk(ids, (id) => userApi.setBanned(id, action === "ban")),
    onSettled: invalidate,
  });
};
