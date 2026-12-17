interface SearchBarProps {
  defaultValue?: string;
  size?: "large" | "compact";
}

export function SearchBar({ defaultValue = "", size = "large" }: SearchBarProps) {
  const isLarge = size === "large";

  return (
    <form
      action="/search"
      method="GET"
      role="search"
      aria-label="Product search"
      className="flex w-full flex-col gap-2 sm:flex-row"
    >
      <label htmlFor="kartcompare-search-input" className="sr-only">
        Search for a product
      </label>
      <input
        id="kartcompare-search-input"
        name="q"
        type="search"
        defaultValue={defaultValue}
        placeholder="Search for a product (e.g. demo headphones)"
        minLength={2}
        maxLength={120}
        required
        className={`w-full rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 ${
          isLarge ? "px-4 py-3.5 text-base" : "px-3.5 py-2.5 text-sm"
        }`}
      />
      <button
        type="submit"
        className={`shrink-0 rounded-xl bg-sky-700 font-semibold text-white transition hover:bg-sky-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 dark:bg-sky-600 dark:hover:bg-sky-500 ${
          isLarge ? "px-6 py-3.5 text-base" : "px-5 py-2.5 text-sm"
        }`}
      >
        Compare prices
      </button>
    </form>
  );
}
