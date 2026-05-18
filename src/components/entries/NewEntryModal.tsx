"use client";

import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EntryForm, type EntryFormValues } from "./EntryForm";
import { createEntryWithPhotos } from "@/services/entryService";
import { entriesKey } from "@/hooks/useEntries";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  uid: string;
  year: number;
  defaultMonth?: number;
}

export function NewEntryModal({ open, onOpenChange, uid, year, defaultMonth }: Props) {
  const qc = useQueryClient();

  const initial =
    defaultMonth !== undefined
      ? {
          id: "",
          userId: uid,
          title: "",
          notes: "",
          rating: 0,
          favorite: false,
          photos: [],
          date: new Date(year, defaultMonth, new Date().getDate()),
          createdAt: new Date(),
          updatedAt: new Date(),
        }
      : undefined;

  const onSubmit = async (v: EntryFormValues) => {
    try {
      await createEntryWithPhotos({
        userId: uid,
        title: v.title,
        notes: v.notes,
        rating: v.rating,
        date: v.date,
        favorite: v.favorite,
        files: v.newFiles,
      });
      toast.success("Entry added");
      await qc.invalidateQueries({ queryKey: entriesKey(uid, year) });
      await qc.invalidateQueries({ queryKey: entriesKey(uid, v.date.getFullYear()) });
      onOpenChange(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to add entry");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New entry</DialogTitle>
        </DialogHeader>
        <EntryForm
          initial={initial}
          submitLabel="Add entry"
          onCancel={() => onOpenChange(false)}
          onSubmit={onSubmit}
        />
      </DialogContent>
    </Dialog>
  );
}
