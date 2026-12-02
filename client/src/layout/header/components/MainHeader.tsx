import { List } from "@phosphor-icons/react";

import { Logo } from "@/components/common/logo";

import HeaderActions from "./HeaderActions";
import SearchBar from "./SearchBar";

interface MainHeaderProps {
  menuOpen: boolean;
  onMenuClick: () => void;
}

/**
 * Desktop: [Logo] [Search x2] [Actions]  (grid 4 cột, khớp với thanh nav bên dưới)
 * Mobile : [Menu + Logo] [Actions] / [Search]
 */
const MainHeader = ({ menuOpen, onMenuClick }: MainHeaderProps) => (
  <div className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-3 py-4 lg:grid-cols-4 lg:py-5">
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Mở menu"
        aria-expanded={menuOpen}
        aria-controls="mobile-menu"
        className="-ml-2 rounded-full p-2 text-white transition-colors hover:bg-white/10 hover:text-primary focus-visible:outline-2 focus-visible:outline-primary lg:hidden"
      >
        <List className="size-6" aria-hidden="true" />
      </button>
      <Logo variant="light" />
    </div>

    <SearchBar className="order-last col-span-2 lg:order-none" />

    <HeaderActions />
  </div>
);

export default MainHeader;
