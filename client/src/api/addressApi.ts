import axios from "axios";

import type { AddressPlace } from "@/types/user";

import { ADDRESS_API_URL } from "./endpoints";

/**
 * Instance riêng cho API công khai bên thứ ba.
 * KHÔNG dùng axiosClient: nó tự gắn access token của người dùng vào mọi request.
 */
const addressClient = axios.create({ baseURL: ADDRESS_API_URL, timeout: 15_000 });

interface ApiPlace {
  code: number;
  name: string;
}

interface ApiProvince extends ApiPlace {
  wards?: ApiPlace[] | null;
}

const toPlace = ({ code, name }: ApiPlace): AddressPlace => ({ code: String(code), name });

export const addressApi = {
  getProvinces: () => addressClient.get<ApiPlace[]>("/p/").then((res) => res.data.map(toPlace)),

  /** v2 chỉ có 2 cấp: ward nằm trực tiếp dưới province (depth=2) */
  getWards: (provinceCode: string) =>
    addressClient
      .get<ApiProvince>(`/p/${provinceCode}`, { params: { depth: 2 } })
      .then((res) => (res.data.wards ?? []).map(toPlace)),
};
