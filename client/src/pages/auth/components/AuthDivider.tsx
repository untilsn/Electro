/** Đường kẻ có chữ ở giữa (vd: "hoặc tiếp tục với") */
const AuthDivider = ({ children }: { children: string }) => (
  <div className="flex items-center gap-3 text-[13px] font-light text-gray-500">
    <span aria-hidden="true" className="h-px flex-1 bg-border" />
    {children}
    <span aria-hidden="true" className="h-px flex-1 bg-border" />
  </div>
);

export default AuthDivider;
