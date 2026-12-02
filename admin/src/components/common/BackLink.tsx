import { ArrowLeft } from "@phosphor-icons/react";
import { Link } from "react-router-dom";

import { cn } from "@/lib/utils";

interface BackLinkProps {
  to: string;
  children: string;
  className?: string;
}

/** Liên kết "← quay lại" ở đầu các trang con */
export default function BackLink({ to, children, className }: BackLinkProps) {
  return (
    <Link
      to={to}
      className={cn(
        "inline-flex items-center gap-2 rounded-lg text-sm font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/40",
        className,
      )}
    >
      <ArrowLeft className="size-4" />
      {children}
    </Link>
  );
}
