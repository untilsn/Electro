export default function PageLoader() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div
        role="status"
        aria-label="Đang tải"
        className="size-10 animate-spin rounded-full border-4 border-primary/25 border-t-primary"
      />
    </div>
  );
}
