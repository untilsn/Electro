import { memo } from "react";
import { Link } from "react-router-dom";

import { HEADER_ACTION, type ActionItem } from "@/constants/headerConstant";
import { useHeaderCounts } from "../hooks/useHeaderState";

const HeaderActions = () => {
  const { wishlist, cart } = useHeaderCounts();
  const counts: Partial<Record<ActionItem["id"], number>> = { wishlist, cart };

  return (
    <div className="flex items-center justify-end gap-1 sm:gap-3">
      {HEADER_ACTION.map(({ id, label, path, icon: Icon }) => {
        const count = counts[id] ?? 0;

        return (
          <Link
            key={id}
            to={path}
            aria-label={count > 0 ? `${label} (${count})` : label}
            className="group flex min-w-10 flex-col items-center gap-1 px-1.5 py-1 text-white transition-colors duration-200 hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:min-w-14"
          >
            <span className="relative">
              <Icon
                weight={count > 0 ? "fill" : "regular"}
                className="size-5.5"
                aria-hidden="true"
              />

              {count > 0 && (
                <span className="absolute -top-2 -right-2.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-primary px-1 text-[11px] leading-none font-semibold text-primary-foreground ring-2 ring-gray-900">
                  {count > 99 ? "99+" : count}
                </span>
              )}
            </span>

            <span className="hidden text-xs text-gray-400 transition-colors duration-200 group-hover:text-primary sm:block">
              {label}
            </span>
          </Link>
        );
      })}
    </div>
  );
};

export default memo(HeaderActions);
