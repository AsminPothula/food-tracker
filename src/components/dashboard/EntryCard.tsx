"use client";

import { motion } from "framer-motion";
import { Heart } from "lucide-react";
import { StarRating } from "./StarRating";
import { cn } from "@/lib/utils";
import { formatDateShort } from "@/lib/date";
import type { FoodEntry } from "@/types/entry";

interface Props {
  entry: FoodEntry;
  onClick: () => void;
}

export function EntryCard({ entry, onClick }: Props) {
  const cover = entry.photos[0]?.url;
  return (
    <motion.button
      type="button"
      whileHover={{ y: -2 }}
      transition={{ type: "spring", stiffness: 300, damping: 24 }}
      onClick={onClick}
      className="group flex w-full flex-col overflow-hidden rounded-xl border bg-card text-left shadow-soft transition-shadow hover:shadow-md focus:outline-none focus:ring-2 focus:ring-ring"
    >
      <div className={cn("relative aspect-[4/3] w-full overflow-hidden bg-muted")}>
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={cover}
            alt={entry.title || "Food entry"}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs text-muted-foreground">
            No image
          </div>
        )}
        {entry.favorite && (
          <div className="absolute right-2 top-2 rounded-full bg-background/80 p-1.5 text-rose-500 backdrop-blur">
            <Heart className="h-3.5 w-3.5 fill-rose-500" />
          </div>
        )}
        {entry.photos.length > 1 && (
          <div className="absolute bottom-2 right-2 rounded-md bg-black/60 px-1.5 py-0.5 text-[10px] font-medium text-white">
            +{entry.photos.length - 1}
          </div>
        )}
      </div>
      <div className="flex flex-col gap-1 p-3">
        <div className="flex items-start justify-between gap-2">
          <div className="line-clamp-1 text-sm font-semibold">
            {entry.title || "Untitled"}
          </div>
        </div>
        <div className="flex items-center justify-between">
          <StarRating value={entry.rating} size="sm" readOnly />
          <span className="text-xs text-muted-foreground">{formatDateShort(entry.date)}</span>
        </div>
      </div>
    </motion.button>
  );
}
