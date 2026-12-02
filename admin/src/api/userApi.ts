import { ADMIN_ENDPOINTS } from "@/api/endpoints";
import axiosAdmin from "@/lib/axios";
import type {
  AdminUser,
  UserCreatePayload,
  UserListParams,
  UserListResult,
  UserRole,
  UserUpdatePayload,
} from "@/types/user";

const BASE = ADMIN_ENDPOINTS.users;

interface ListApiResponse {
  data: AdminUser[];
  pagination: UserListResult["pagination"];
  summary: UserListResult["summary"];
}

const unwrap = <T>(promise: Promise<{ data: { data: T } }>) => promise.then((res) => res.data.data);

export const userApi = {
  list: async (params: UserListParams): Promise<UserListResult> => {
    const { data } = await axiosAdmin.get<ListApiResponse>(BASE, {
      params: { ...params, search: params.search || undefined },
    });
    return { items: data.data, pagination: data.pagination, summary: data.summary };
  },

  /** Lấy toàn bộ kết quả theo bộ lọc (duyệt từng trang 100 dòng) – dùng cho xuất dữ liệu */
  listAll: async (params: Omit<UserListParams, "page" | "limit">): Promise<AdminUser[]> => {
    const first = await userApi.list({ ...params, page: 1, limit: 100 });
    const all = [...first.items];

    for (let page = 2; page <= first.pagination.totalPages; page++) {
      const next = await userApi.list({ ...params, page, limit: 100 });
      all.push(...next.items);
    }

    return all;
  },

  get: (id: string) => unwrap<AdminUser>(axiosAdmin.get(`${BASE}/${id}`)),

  create: (payload: UserCreatePayload) => unwrap<AdminUser>(axiosAdmin.post(BASE, payload)),

  update: (id: string, payload: UserUpdatePayload) =>
    unwrap<AdminUser>(axiosAdmin.put(`${BASE}/${id}`, payload)),

  setBanned: (id: string, isBanned: boolean) =>
    unwrap<AdminUser>(axiosAdmin.patch(`${BASE}/${id}/status`, { isBanned })),

  setRole: (id: string, role: UserRole) =>
    unwrap<AdminUser>(axiosAdmin.patch(`${BASE}/${id}/role`, { role })),

  remove: (id: string) => axiosAdmin.delete(`${BASE}/${id}`),
};
