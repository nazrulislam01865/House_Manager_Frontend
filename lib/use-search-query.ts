"use client";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
export function useSearchQuery(setSearch: (value: string) => void, setPage: (value: number) => void) {
  const query = useSearchParams().get("search");
  useEffect(() => {
    if (query !== null) {
      setSearch(query);
      setPage(1);
    }
  }, [query, setSearch, setPage]);
}
