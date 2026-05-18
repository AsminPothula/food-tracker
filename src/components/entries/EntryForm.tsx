"use client";

import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { StarRating } from "@/components/dashboard/StarRating";
import { ImageUploader } from "./ImageUploader";
import { entrySchema, type EntryFormInput } from "@/lib/validators";
import { toDateInputValue } from "@/lib/date";
import type { FoodEntry, FoodPhoto } from "@/types/entry";

export interface EntryFormValues {
  title: string;
  notes: string;
  rating: number;
  date: Date;
  favorite: boolean;
  keepPhotos: FoodPhoto[];
  newFiles: File[];
}

interface Props {
  initial?: FoodEntry;
  onCancel: () => void;
  onSubmit: (values: EntryFormValues) => Promise<void>;
  submitLabel?: string;
}

export function EntryForm({ initial, onCancel, onSubmit, submitLabel = "Save" }: Props) {
  const form = useForm<EntryFormInput>({
    resolver: zodResolver(entrySchema),
    defaultValues: {
      title: initial?.title ?? "",
      notes: initial?.notes ?? "",
      rating: initial?.rating ?? 0,
      favorite: initial?.favorite ?? false,
      date: toDateInputValue(initial?.date ?? new Date()),
    },
  });

  const [keepPhotos, setKeepPhotos] = useState<FoodPhoto[]>(initial?.photos ?? []);
  const [newFiles, setNewFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const handle = form.handleSubmit(async (values) => {
    setSubmitting(true);
    try {
      const [y, m, d] = values.date.split("-").map(Number);
      const date = new Date(y, (m ?? 1) - 1, d ?? 1, 12, 0, 0);
      await onSubmit({
        title: values.title?.trim() ?? "",
        notes: values.notes?.trim() ?? "",
        rating: values.rating,
        date,
        favorite: values.favorite,
        keepPhotos,
        newFiles,
      });
    } finally {
      setSubmitting(false);
    }
  });

  return (
    <form onSubmit={handle} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="title">Title</Label>
        <Input id="title" placeholder="e.g. Tonkotsu ramen" {...form.register("title")} />
        {form.formState.errors.title && (
          <p className="text-xs text-destructive">{form.formState.errors.title.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">Notes</Label>
        <Textarea id="notes" placeholder="What did you think?" rows={4} {...form.register("notes")} />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>Rating</Label>
          <Controller
            control={form.control}
            name="rating"
            render={({ field }) => (
              <StarRating value={field.value ?? 0} onChange={field.onChange} />
            )}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="date">Date</Label>
          <Input id="date" type="date" {...form.register("date")} />
          {form.formState.errors.date && (
            <p className="text-xs text-destructive">{form.formState.errors.date.message}</p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Controller
          control={form.control}
          name="favorite"
          render={({ field }) => (
            <label className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={field.value}
                onChange={(e) => field.onChange(e.target.checked)}
                className="h-4 w-4 rounded border-input"
              />
              Mark as favorite
            </label>
          )}
        />
      </div>

      <div className="space-y-2">
        <Label>Photos</Label>
        <ImageUploader
          existing={keepPhotos}
          onExistingChange={setKeepPhotos}
          newFiles={newFiles}
          onNewFilesChange={setNewFiles}
        />
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onCancel} disabled={submitting}>
          Cancel
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
