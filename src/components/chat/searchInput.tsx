import { IoSearch } from "react-icons/io5";

type SearchInputType = {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  autoFocus?: boolean;
};

export const SearchInput = ({
  value,
  onChange,
  placeholder,
  autoFocus,
}: SearchInputType) => (
  <label className="flex items-center gap-2 rounded-xl border border-line bg-ink/60 px-3 py-2 focus-within:border-private">
    <IoSearch className="size-4 shrink-0 text-muted" aria-hidden />
    <input
      type="search"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      autoFocus={autoFocus}
      aria-label={placeholder}
      className="w-full bg-transparent text-sm outline-none focus-visible:outline-none placeholder:text-muted/70"
    />
  </label>
);
