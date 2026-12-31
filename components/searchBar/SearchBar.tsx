"use client";

import React, { useState, useRef, useEffect, forwardRef } from "react";
import { DEFAULT_TRENDING_KEYWORDS } from "@/utils/search";

export interface SearchBarProps {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  onSearch?: (query: string) => void;
  onClear?: () => void;
  placeholder?: string;
  showTrending?: boolean;
  trendingKeywords?: string[];
  isLoading?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
  autoFocus?: boolean;
}

const SearchBar = forwardRef<HTMLInputElement, SearchBarProps>(
  (
    {
      value: controlledValue,
      defaultValue = "",
      onChange,
      onSearch,
      onClear,
      placeholder = "Cari kaos, kemeja, celana, sepatu, atau koleksi Jovique...",
      showTrending = true,
      trendingKeywords = DEFAULT_TRENDING_KEYWORDS,
      isLoading = false,
      size = "md",
      className = "",
      autoFocus = false,
    },
    forwardedRef
  ) => {
    const [internalValue, setInternalValue] = useState(defaultValue);
    const [isFocused, setIsFocused] = useState(false);
    const inputRef = useRef<HTMLInputElement | null>(null);

    const isControlled = controlledValue !== undefined;
    const query = isControlled ? controlledValue : internalValue;

    const setRefs = (element: HTMLInputElement | null) => {
      inputRef.current = element;
      if (typeof forwardedRef === "function") {
        forwardedRef(element);
      } else if (forwardedRef) {
        forwardedRef.current = element;
      }
    };

    useEffect(() => {
      const handleKeyDown = (e: KeyboardEvent) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
          if (e.defaultPrevented) return;
          const input = inputRef.current;
          if (input && input.offsetParent !== null) {
            e.preventDefault();
            input.focus();
          }
        }
        if (e.key === "Escape" && isFocused) {
          e.preventDefault();
          inputRef.current?.blur();
        }
      };

      window.addEventListener("keydown", handleKeyDown);
      return () => window.removeEventListener("keydown", handleKeyDown);
    }, [isFocused]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const newVal = e.target.value;
      if (!isControlled) setInternalValue(newVal);
      if (onChange) onChange(newVal);
    };

    const handleClear = () => {
      if (!isControlled) setInternalValue("");
      if (onChange) onChange("");
      if (onClear) onClear();
      inputRef.current?.focus();
    };

    const executeSearch = (searchQuery: string) => {
      const trimmed = searchQuery.trim();
      if (!isControlled) setInternalValue(trimmed);
      if (onChange) onChange(trimmed);
      if (onSearch) onSearch(trimmed);
    };

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      executeSearch(query);
    };

    const sizeStyles = {
      sm: {
        container: "h-10 px-3.5",
        input: "text-[13px]",
        icon: "w-4 h-4",
      },
      md: {
        container: "h-12 px-4",
        input: "text-sm",
        icon: "w-4.5 h-4.5",
      },
      lg: {
        container: "h-13 px-5",
        input: "text-base",
        icon: "w-5 h-5",
      },
    };

    const currentSize = sizeStyles[size];

    return (
      <div className={`w-full flex flex-col gap-3 ${className}`}>
        <form
          onSubmit={handleSubmit}
          role="search"
          className={`group relative flex items-center bg-[#F8FAFC] border rounded-xl transition-[border-color,background-color,box-shadow] duration-200 ease-out ${currentSize.container} ${
            isFocused
              ? "bg-white border-[#1474ED] ring-3 ring-[#1474ED]/12 shadow-[0_4px_16px_-4px_rgba(20,116,237,0.16)]"
              : "border-[#E2E8F0] hover:border-[#CBD5E1] hover:bg-white"
          }`}
        >
          <button
            type="submit"
            aria-label="Lakukan pencarian"
            className={`shrink-0 mr-2.5 transition-colors duration-150 cursor-pointer ${
              isFocused ? "text-[#1474ED]" : "text-[#64748B] hover:text-[#0B2545]"
            }`}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={currentSize.icon}
            >
              <circle cx="11" cy="11" r="7" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </button>

          <input
            ref={setRefs}
            type="text"
            inputMode="search"
            value={query}
            onChange={handleInputChange}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder={placeholder}
            autoFocus={autoFocus}
            autoComplete="off"
            spellCheck="false"
            aria-label="Cari produk Jovique"
            className={`w-full bg-transparent text-[#0B1324] placeholder-[#64748B] font-normal focus:outline-none [&::-webkit-search-cancel-button]:hidden ${currentSize.input}`}
          />

          <div className="flex items-center gap-1.5 shrink-0 ml-2">
            {isLoading && (
              <svg
                className="animate-spin w-4 h-4 text-[#1474ED]"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3.5" />
                <path
                  className="opacity-90"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
            )}

            {!isLoading && query && query.length > 0 && (
              <button
                type="button"
                onClick={handleClear}
                aria-label="Hapus kata kunci pencarian"
                className="w-7 h-7 rounded-lg flex items-center justify-center text-[#64748B] hover:text-[#0B1324] hover:bg-[#F1F5F9] transition-colors cursor-pointer"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                  <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
                </svg>
              </button>
            )}

            {(!query || query.length === 0) && (
              <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded-md border border-[#E2E8F0] bg-white text-[10px] font-mono text-[#64748B] select-none">
                ⌘K
              </kbd>
            )}
          </div>
        </form>

        {showTrending && trendingKeywords.length > 0 && (
          <div className="flex items-center gap-2 flex-wrap px-0.5">
            <span className="text-[11px] uppercase tracking-wider font-semibold text-[#64748B] shrink-0 mr-0.5 flex items-center gap-1.5">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
                className="w-3.5 h-3.5 text-[#1474ED]"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M12.577 4.878a.75.75 0 0 1 .919-.53l4.78 1.281a.75.75 0 0 1 .531.919l-1.281 4.78a.75.75 0 0 1-1.449-.387l.81-3.022a19.407 19.407 0 0 0-5.594 5.203.75.75 0 0 1-1.139.093L7 10.06l-4.72 4.72a.75.75 0 0 1-1.06-1.061l5.25-5.25a.75.75 0 0 1 1.06 0l3.074 3.073a20.923 20.923 0 0 1 5.545-4.931l-3.042-.815a.75.75 0 0 1-.53-.919Z"
                  clipRule="evenodd"
                />
              </svg>
              Populer:
            </span>
            {trendingKeywords.map((keyword) => (
              <button
                key={keyword}
                type="button"
                onClick={() => executeSearch(keyword)}
                className="text-xs text-[#334155] bg-white border border-[#E2E8F0] rounded-lg px-2.5 py-1 hover:border-[#1474ED] hover:text-[#1474ED] hover:bg-[#EFF6FF] active:scale-[0.98] transition-colors duration-150 font-medium cursor-pointer"
              >
                {keyword}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }
);

SearchBar.displayName = "SearchBar";

export default SearchBar;
