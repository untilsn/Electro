import { Toaster } from "react-hot-toast";

/** Toaster dùng chung – màu lấy từ biến theme nên tự đổi theo sáng/tối */
export default function AppToaster() {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 3500,
        style: {
          background: "var(--popover)",
          color: "var(--popover-foreground)",
          border: "1px solid var(--border)",
          fontSize: "14px",
          borderRadius: "14px",
          boxShadow: "0 8px 30px rgb(0 0 0 / 0.25)",
        },
        success: { iconTheme: { primary: "#34d399", secondary: "#111416" } },
        error: { iconTheme: { primary: "#f4625f", secondary: "#111416" } },
      }}
    />
  );
}
