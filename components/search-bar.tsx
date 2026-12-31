"use client";

import { Search } from "lucide-react";
import { InputGroup, InputGroupAddon, InputGroupInput } from "./ui/input-group";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { useDebounceCallback } from "@/hooks/useDebouceCallBack";
import { debounce, parseAsString, useQueryState } from "nuqs";
import { Spinner } from "./ui/spinner";
interface SearchBarProps {
  placeholder?: string;
}
export function SearchBar({ placeholder = "Search..." }: SearchBarProps) {
  const searchParams = useSearchParams();

  const searchQuery = searchParams.get("search") || "";
  const [query, setQuery] = useState(searchQuery);

  // implementing nuqs
  const [isPending, startTransition] = useTransition();
  const [searchQuery1, setSearchQuery1] = useQueryState(
    "search",
    parseAsString.withDefault("").withOptions({
      shallow: false,
      startTransition,
    }),
  );

  const handleSearch = (value: string) => {
    setSearchQuery1(value, {
      limitUrlUpdates: value === "" ? undefined : debounce(500),
    });
  };
  return (
    <div className="w-full max-w-xs">
      <InputGroup>
        <InputGroupInput
          onChange={(e) => handleSearch(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              // Bypass debounce and trigger server fetch immediately
              setSearchQuery1(e.currentTarget.value);
            }
          }}
          type="text"
          defaultValue={query}
          placeholder={placeholder}
        />
        <InputGroupAddon align="inline-start">
          <Search />
        </InputGroupAddon>
        {isPending && (
          <InputGroupAddon align="inline-end">
            <Spinner />
          </InputGroupAddon>
        )}
      </InputGroup>
    </div>
  );
}
