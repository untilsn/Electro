import { memo } from "react";
import { NavLink } from "react-router-dom";

import { cn } from "@/lib/utils";

import { HEADER_NAVBAR } from "@/constants/headerConstant";

interface PrimaryNavProps {
  className?: string;
}

const PrimaryNav = ({ className }: PrimaryNavProps) => (
  <ul className={cn("flex items-stretch px-2", className)}>
    {HEADER_NAVBAR.map((item) => (
      <li key={item.id} className="flex flex-1">
        <NavLink
          to={item.url}
          end={item.end}
          className={({ isActive }) =>
            cn(
              "group relative flex flex-1 items-center justify-center px-3 py-3.5 text-[13px] font-medium transition-colors duration-200 hover:text-primary",
              isActive ? "text-primary" : "text-gray-800",
            )
          }
        >
          {({ isActive }) => (
            <>
              {item.title}
              {/* Gạch chân mở rộng từ giữa ra hai bên */}
              <span
                aria-hidden="true"
                className={cn(
                  "absolute inset-x-3 bottom-0 h-0.5 origin-center scale-x-0 bg-primary transition-transform duration-300 group-hover:scale-x-100",
                  isActive && "scale-x-100",
                )}
              />
            </>
          )}
        </NavLink>
      </li>
    ))}
  </ul>
);

export default memo(PrimaryNav);
