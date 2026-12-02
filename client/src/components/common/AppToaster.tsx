import { Toaster } from "react-hot-toast";

/** Toaster dùng chung – màu lấy theo theme (primary / success / danger) */
export default function AppToaster() {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 3500,
        style: {
          background: "#ffffff",
          color: "#333333",
          fontSize: "14px",
          borderRadius: "12px",
          boxShadow: "0 4px 20px rgba(0, 0, 0, 0.15)",
        },
        success: { iconTheme: { primary: "#a6c76c", secondary: "#ffffff" } },
        error: { iconTheme: { primary: "#ef837b", secondary: "#ffffff" } },
      }}
    />
  );
}
