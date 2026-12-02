import { Phone } from "@phosphor-icons/react";
import { Link } from "react-router-dom";

import { HEADER_CONTACT, HEADER_LINKS } from "@/constants/headerConstant";
import { useHeaderUser } from "../hooks/useHeaderState";

const TopBar = () => {
  const { isAuthenticated, userName } = useHeaderUser();

  return (
    <div className="flex items-center justify-between gap-4 border-b border-border-dark py-2 text-[13px]">
      <a
        href={HEADER_CONTACT.href}
        className="flex items-center gap-2 font-medium text-gray-400 transition-colors hover:text-primary"
      >
        <Phone className="size-3.5" aria-hidden="true" />
        <span>
          <span className="hidden sm:inline">Liên hệ: </span>
          {HEADER_CONTACT.label}
        </span>
      </a>

      {isAuthenticated ? (
        <p className="truncate text-gray-400">
          Chào mừng trở lại, <span className="font-semibold text-white">{userName}</span>
        </p>
      ) : (
        <Link
          to={HEADER_LINKS.login}
          className="text-gray-400 transition-colors hover:text-primary"
        >
          Đăng nhập / Đăng ký
        </Link>
      )}
    </div>
  );
};

export default TopBar;
