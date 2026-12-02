import { useState, type FormEvent } from "react";
import { MagnifyingGlassIcon, XIcon } from "@phosphor-icons/react";

interface SearchBoxProps {
  /** Từ khóa đang áp dụng (từ URL). Cha dùng `key` để đặt lại ô nhập khi từ khóa đổi từ nơi khác. */
  value: string;
  onSearch: (keyword: string) => void;
}

const SearchBox = ({ value, onSearch }: SearchBoxProps) => {
  const [draft, setDraft] = useState(value);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSearch(draft);
  };

  const handleClear = () => {
    setDraft("");
    if (value) onSearch("");
  };

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className="flex h-11 items-center rounded-full border border-border bg-white py-1 pr-1 pl-4 transition-shadow focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/40"
    >
      <MagnifyingGlassIcon className="size-4 shrink-0 text-gray-500" aria-hidden="true" />
      <input
        type="search"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        placeholder="Tìm kiếm sản phẩm..."
        aria-label="Tìm kiếm sản phẩm"
        autoComplete="off"
        className="h-full min-w-0 flex-1 bg-transparent px-3 text-sm text-gray-800 outline-none placeholder:text-gray-500 [&::-webkit-search-cancel-button]:appearance-none"
      />
      {draft && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Xóa từ khóa"
          className="mr-1 flex size-7 items-center justify-center rounded-full text-gray-500 hover:bg-gray-200 hover:text-gray-800"
        >
          <XIcon className="size-4" aria-hidden="true" />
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

export default SearchBox;
