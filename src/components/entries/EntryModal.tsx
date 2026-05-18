"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Heart, Pencil, Trash2, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ImageCarousel } from "./ImageCarousel";
import { StarRating } from "@/components/dashboard/StarRating";
import { EntryForm, type EntryFormValues } from "./EntryForm";
import { formatDateShort } from "@/lib/date";
import {
  deleteEntryWithPhotos,
  updateEntryWithPhotos,
} from "@/services/entryService";
import { entriesKey } from "@/hooks/useEntries";
import type { FoodEntry } from "@/types/entry";

interface Props {
  entry: FoodEntry | null;
  open: boolean;
  onOpenChange: (v: boolean) => void;
  year: number;
  uid: string;
}

export function EntryModal({ entry, open, onOpenChange, year, uid }: Props) {
  const [mode, setMode] = useState<"view" | "edit">("view");
  const [deleting, setDeleting] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const qc = useQueryClient();

  if (!entry) return null;

  const onSave = async (v: EntryFormValues) => {
    try {
      await updateEntryWithPhotos(entry, v);
      toast.success("Entry updated");
      await qc.invalidateQueries({ queryKey: entriesKey(uid, year) });
      setMode("view");
      onOpenChange(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update");
    }
  };

  const onDelete = async () => {
    setDeleting(true);
    try {
      await deleteEntryWithPhotos(entry);
      toast.success("Entry deleted");
      await qc.invalidateQueries({ queryKey: entriesKey(uid, year) });
      onOpenChange(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete");
    } finally {
      setDeleting(false);
      setConfirming(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        onOpenChange(v);
        if (!v) {
          setMode("view");
          setConfirming(false);
        }
      }}
    >
      <DialogContent className="max-w-2xl">
        {mode === "view" ? (
          <>
            <DialogHeader>
              <DialogTitle className="pr-8 flex items-center gap-2">
                {entry.title || "Untitled"}
                {entry.favorite && <Heart className="h-4 w-4 fill-rose-500 text-rose-500" />}
              </DialogTitle>
              <DialogDescription>{formatDateShort(entry.date)}</DialogDescription>
            </DialogHeader>

            <ImageCarousel urls={entry.photos.map((p) => p.url)} />

            <div className="flex items-center gap-3">
              <StarRating value={entry.rating} readOnly />
              {entry.rating > 0 && (
                <span className="text-sm text-muted-foreground">{entry.rating} / 5</span>
              )}
            </div>

            {entry.notes && (
              <div className="rounded-lg bg-muted/40 p-3 text-sm whitespace-pre-wrap">
                {entry.notes}
              </div>
            )}

            <DialogFooter className="gap-2">
              {confirming ? (
                <>
                  <span className="mr-auto text-sm text-muted-foreground">
                    Delete this entry?
                  </span>
                  <Button
                    variant="outline"
                    onClick={() => setConfirming(false)}
                    disabled={deleting}
                  >
                    Cancel
                  </Button>
                  <Button variant="destructive" onClick={onDelete} disabled={deleting}>
                    {deleting && <Loader2 className="h-4 w-4 animate-spin" />}
                    Delete
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    variant="outline"
                    onClick={() => setConfirming(true)}
                  >
                    <Trash2 className="h-4 w-4" /> Delete
                  </Button>
                  <Button onClick={() => setMode("edit")}>
                    <Pencil className="h-4 w-4" /> Edit
                  </Button>
                </>
              )}
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Edit entry</DialogTitle>
            </DialogHeader>
            <EntryForm
              initial={entry}
              submitLabel="Save changes"
              onCancel={() => setMode("view")}
              onSubmit={onSave}
            />
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
