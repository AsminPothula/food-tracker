"use client";

import { useQuery } from "@tanstack/react-query";
import { listEntriesByYear } from "@/firebase/entries";

export function entriesKey(uid: string | undefined, year: number) {
  return ["entries", uid ?? "anon", year] as const;
}

export function useEntries(uid: string | undefined, year: number) {
  return useQuery({
    queryKey: entriesKey(uid, year),
    queryFn: () => listEntriesByYear(uid!, year),
    enabled: Boolean(uid),
    staleTime: 30_000,
  });
}
