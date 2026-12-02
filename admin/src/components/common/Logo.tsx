import { Lightning } from "@phosphor-icons/react";
import { Link } from "react-router-dom";

import { cn } from "@/lib/utils";
import { PATHS } from "@/routers/paths";

interface LogoProps {
  /** Ẩn chữ, chỉ còn biểu tượng (sidebar thu gọn) */
  iconOnly?: boolean;
  className?: string;
}

const Logo = ({ iconOnly = false, className }: LogoProps) => (
  <Link
    to={PATHS.dashboard}
    aria-label="Electro Admin"
    className={cn(
      "flex items-center gap-3 rounded-xl outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40",
      className,
    )}
  >
    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
      <Lightning weight="fill" className="size-5" />
    </span>
    {!iconOnly && <span className="text-xl font-semibold tracking-tight">Electro</span>}
  </Link>
);

export default Logo;
