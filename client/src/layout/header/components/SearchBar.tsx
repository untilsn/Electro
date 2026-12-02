import { useRef, useState, type FormEvent } from "react";
import { MagnifyingGlass, X } from "@phosphor-icons/react";
import { useNavigate, useSearchParams } from "react-router-dom";

import { cn } from "@/lib/utils";

import { HEADER_LINKS } from "@/constants/headerConstant";

interface SearchBarProps {
  className?: string;
}

const SearchBar = ({ className }: SearchBarProps) => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(searchParams.get("search") ?? "");

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const keyword = value.trim();
    if (!keyword) return;

    navigate({
      pathname: HEADER_LINKS.shop,
      search: new URLSearchParams({ search: keyword }).toString(),
    });
  };

  const handleClear = () => {
    setValue("");
    inputRef.current?.focus();
  };

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className={cn(
        "flex h-11 items-center rounded-full bg-white py-1 pr-1 pl-4 ring-2 ring-transparent transition-shadow duration-200 focus-within:ring-primary/60",
        className,
      )}
    >
      <MagnifyingGlass className="size-4 shrink-0 text-gray-500" aria-hidden="true" />

      <input
        ref={inputRef}
        id="header-search"
        name="search"
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Tìm kiếm sản phẩm..."
        aria-label="Tìm kiếm sản phẩm"
        autoComplete="off"
        className="h-full min-w-0 flex-1 bg-transparent px-3 text-sm text-gray-800 outline-none placeholder:text-gray-500 [&::-webkit-search-cancel-button]:appearance-none"
      />

      {value && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Xóa từ khóa"
          className="mr-1 flex size-7 items-center justify-center rounded-full text-gray-500 transition-colors hover:bg-gray-200 hover:text-gray-800"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      )}

      <button
        type="submit"
        className="h-full rounded-full bg-primary px-6 text-[13px] font-medium text-primary-foreground transition-colors hover:bg-primary/90"
      >
        Tìm
      </button>
    </form>
  );
};

export default SearchBar;
