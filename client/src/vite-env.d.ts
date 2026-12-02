/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_BACKEND_URL: string;
  /** Địa chỉ Socket.IO (cùng host với API, không có /api). Bỏ trống thì suy ra từ VITE_BACKEND_URL */
  readonly VITE_SOCKET_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
