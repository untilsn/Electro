import type { WebStorage } from "redux-persist";

/**
 * Storage cho redux-persist dựa trên localStorage.
 * Tự viết thay vì `redux-persist/lib/storage` vì bản đó là CommonJS,
 * khi build bằng Vite sẽ lỗi "getItem is not a function".
 */
const storage: WebStorage = {
  getItem: (key) => Promise.resolve(localStorage.getItem(key)),
  setItem: (key, value) => {
    localStorage.setItem(key, value);
    return Promise.resolve();
  },
  removeItem: (key) => {
    localStorage.removeItem(key);
    return Promise.resolve();
  },
};

export default storage;
