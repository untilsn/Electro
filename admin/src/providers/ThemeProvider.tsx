import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from "react";

export type ThemeMode = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

/** Key này phải khớp với script chống nháy trong index.html */
export const THEME_STORAGE_KEY = "electro-admin:theme";
const DEFAULT_MODE: ThemeMode = "dark";

interface ThemeContextValue {
  /** Lựa chọn của người dùng (có thể là "system") */
  mode: ThemeMode;
  /** Theme đang hiển thị thực tế: luôn là light hoặc dark */
  theme: ResolvedTheme;
  setMode: (mode: ThemeMode) => void;
  /** Đảo giữa light <-> dark (dựa trên theme đang hiển thị) */
  toggleTheme: () => void;
}

// eslint-disable-next-line react-refresh/only-export-components
export const ThemeContext = createContext<ThemeContextValue | null>(null);

const readStoredMode = (): ThemeMode => {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === "light" || stored === "dark" || stored === "system") return stored;
  } catch {
    // localStorage bị chặn (chế độ riêng tư...) -> dùng mặc định
  }
  return DEFAULT_MODE;
};

const prefersDark = () => window.matchMedia("(prefers-color-scheme: dark)").matches;

const resolve = (mode: ThemeMode): ResolvedTheme =>
  mode === "system" ? (prefersDark() ? "dark" : "light") : mode;

/** Gắn class `dark` + color-scheme lên <html>; `animate` bật transition màu trong 300ms */
const applyTheme = (theme: ResolvedTheme, animate: boolean) => {
  const root = document.documentElement;

  if (animate) {
    root.classList.add("theme-transition");
    window.setTimeout(() => root.classList.remove("theme-transition"), 300);
  }

  root.classList.toggle("dark", theme === "dark");
  root.style.colorScheme = theme;
};

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>(readStoredMode);
  const [theme, setTheme] = useState<ResolvedTheme>(() => resolve(readStoredMode()));

  const setMode = useCallback((next: ThemeMode) => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // bỏ qua: theme vẫn đổi trong phiên hiện tại
    }
    const resolved = resolve(next);
    applyTheme(resolved, true);
    setModeState(next);
    setTheme(resolved);
  }, []);

  // Chế độ "system": theo dõi khi hệ điều hành đổi sáng/tối
  useEffect(() => {
    if (mode !== "system") return;

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      const resolved = media.matches ? "dark" : "light";
      applyTheme(resolved, true);
      setTheme(resolved);
    };

    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [mode]);

  // Đồng bộ giữa nhiều tab
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== THEME_STORAGE_KEY) return;
      const next = readStoredMode();
      const resolved = resolve(next);
      applyTheme(resolved, true);
      setModeState(next);
      setTheme(resolved);
    };

    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const toggleTheme = useCallback(
    () => setMode(theme === "dark" ? "light" : "dark"),
    [theme, setMode],
  );

  const value = useMemo(
    () => ({ mode, theme, setMode, toggleTheme }),
    [mode, theme, setMode, toggleTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
