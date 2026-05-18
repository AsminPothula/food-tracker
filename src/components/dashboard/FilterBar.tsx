"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MONTHS } from "@/lib/date";

interface Props {
  minRating: number;
  onMinRatingChange: (n: number) => void;
  monthFilter: number | null;
  onMonthFilterChange: (m: number | null) => void;
}

export function FilterBar({
  minRating,
  onMinRatingChange,
  monthFilter,
  onMonthFilterChange,
}: Props) {
  return (
    <div className="flex flex-wrap gap-2">
      <Select
        value={String(minRating)}
        onValueChange={(v) => onMinRatingChange(Number(v))}
      >
        <SelectTrigger className="w-36">
          <SelectValue placeholder="Min rating" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="0">Any rating</SelectItem>
          <SelectItem value="1">★ 1+</SelectItem>
          <SelectItem value="2">★ 2+</SelectItem>
          <SelectItem value="3">★ 3+</SelectItem>
          <SelectItem value="4">★ 4+</SelectItem>
          <SelectItem value="5">★ 5</SelectItem>
        </SelectContent>
      </Select>
      <Select
        value={monthFilter === null ? "all" : String(monthFilter)}
        onValueChange={(v) => onMonthFilterChange(v === "all" ? null : Number(v))}
      >
        <SelectTrigger className="w-40">
          <SelectValue placeholder="Month" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All months</SelectItem>
          {MONTHS.map((m, i) => (
            <SelectItem key={m} value={String(i)}>
              {m}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
