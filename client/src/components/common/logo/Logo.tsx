import { Link } from "react-router-dom";

import { cn } from "@/lib/utils";

import LogoSvg from "./LogoSvg";

interface LogoProps {
  /** `light`: chữ trắng (nền tối) · `dark`: chữ đậm (nền sáng) */
  variant?: "light" | "dark";
  className?: string;
  onClick?: () => void;
}

const VARIANT_CLASS = {
  light: "text-white",
  dark: "text-gray-800",
} as const;

const Logo = ({ variant = "dark", className, onClick }: LogoProps) => (
  <Link
    to="/"
    onClick={onClick}
    aria-label="Về trang chủ"
    className="inline-flex shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
  >
    <LogoSvg className={cn("h-7 w-auto sm:h-10.5", VARIANT_CLASS[variant], className)} />
  </Link>
);

export default Logo;
