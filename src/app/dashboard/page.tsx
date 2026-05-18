"use client";

import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { useUIStore } from "@/store/uiStore";
import { useEntries } from "@/hooks/useEntries";
import { YearSelector } from "@/components/dashboard/YearSelector";
import { SearchBar } from "@/components/dashboard/SearchBar";
import { FilterBar } from "@/components/dashboard/FilterBar";
import { EntryCard } from "@/components/dashboard/EntryCard";
import { EmptyState } from "@/components/dashboard/EmptyState";
import { EntryModal } from "@/components/entries/EntryModal";
import { NewEntryModal } from "@/components/entries/NewEntryModal";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { MONTHS, monthName } from "@/lib/date";
import type { FoodEntry } from "@/types/entry";

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const {
    selectedYear,
    expandedMonth,
    searchText,
    minRating,
    monthFilter,
    setYear,
    setExpandedMonth,
    setSearchText,
    setMinRating,
    setMonthFilter,
  } = useUIStore();

  const { data, isLoading, isError, refetch } = useEntries(user?.uid, selectedYear);

  const [selected, setSelected] = useState<FoodEntry | null>(null);
  const [newOpen, setNewOpen] = useState(false);
  const [newMonth, setNewMonth] = useState<number | undefined>(undefined);

  const filtered = useMemo(() => {
    const text = searchText.trim().toLowerCase();
    return (data ?? []).filter((e) => {
      if (e.rating < minRating) return false;
      if (monthFilter !== null && e.date.getMonth() !== monthFilter) return false;
      if (text) {
        const hay = `${e.title} ${e.notes}`.toLowerCase();
        if (!hay.includes(text)) return false;
      }
      return true;
    });
  }, [data, searchText, minRating, monthFilter]);

  const byMonth = useMemo(() => {
    const map = new Map<number, FoodEntry[]>();
    for (let i = 0; i < 12; i++) map.set(i, []);
    for (const e of filtered) {
      const m = e.date.getMonth();
      map.get(m)!.push(e);
    }
    return map;
  }, [filtered]);

  const openNew = (month?: number) => {
    setNewMonth(month);
    setNewOpen(true);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 md:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Your food journal</h1>
          <p className="text-sm text-muted-foreground">
            Track everything you taste, year by year.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <YearSelector value={selectedYear} onChange={setYear} />
          <Button onClick={() => openNew()}>
            <Plus className="h-4 w-4" /> Add entry
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex-1">
          <SearchBar value={searchText} onChange={setSearchText} />
        </div>
        <FilterBar
          minRating={minRating}
          onMinRatingChange={setMinRating}
          monthFilter={monthFilter}
          onMonthFilterChange={setMonthFilter}
        />
      </div>

      {isError && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm">
          Failed to load entries.{" "}
          <button onClick={() => refetch()} className="text-primary underline">
            Try again
          </button>
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="aspect-[4/3] w-full rounded-xl" />
          ))}
        </div>
      ) : (
        <Accordion
          type="single"
          collapsible
          value={expandedMonth !== null ? `m-${expandedMonth}` : undefined}
          onValueChange={(v) =>
            setExpandedMonth(v && v.startsWith("m-") ? Number(v.slice(2)) : null)
          }
        >
          {MONTHS.map((_, monthIdx) => {
            const entries = byMonth.get(monthIdx) ?? [];
            const totalForMonth = (data ?? []).filter(
              (e) => e.date.getMonth() === monthIdx
            ).length;
            if (monthFilter !== null && monthFilter !== monthIdx) return null;
            return (
              <AccordionItem key={monthIdx} value={`m-${monthIdx}`}>
                <AccordionTrigger className="group">
                  <div className="flex flex-1 items-center justify-between pr-3">
                    <div className="flex items-center gap-3">
                      <span className="text-base">{monthName(monthIdx)}</span>
                      <span className="text-xs text-muted-foreground">
                        {totalForMonth} {totalForMonth === 1 ? "entry" : "entries"}
                      </span>
                    </div>
                    <div className="hidden items-center gap-1 sm:flex">
                      {entries.slice(0, 4).map((e) =>
                        e.photos[0] ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            key={e.id}
                            src={e.photos[0].url}
                            alt=""
                            className="h-7 w-7 rounded-md object-cover ring-1 ring-border"
                          />
                        ) : null
                      )}
                    </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="mb-3 flex justify-end">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        openNew(monthIdx);
                      }}
                    >
                      <Plus className="h-3.5 w-3.5" /> Add to {monthName(monthIdx)}
                    </Button>
                  </div>
                  {entries.length === 0 ? (
                    <EmptyState
                      title={`No entries in ${monthName(monthIdx)}`}
                      hint="Click + Add to log your first one."
                    />
                  ) : (
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      {entries.map((e) => (
                        <EntryCard key={e.id} entry={e} onClick={() => setSelected(e)} />
                      ))}
                    </div>
                  )}
                </AccordionContent>
              </AccordionItem>
            );
          })}
        </Accordion>
      )}

      <EntryModal
        entry={selected}
        open={Boolean(selected)}
        onOpenChange={(v) => !v && setSelected(null)}
        year={selectedYear}
        uid={user?.uid ?? ""}
      />

      {user && (
        <NewEntryModal
          open={newOpen}
          onOpenChange={setNewOpen}
          uid={user.uid}
          year={selectedYear}
          defaultMonth={newMonth}
        />
      )}
    </div>
  );
}
