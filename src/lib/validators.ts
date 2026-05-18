import { z } from "zod";

export const authSchema = z.object({
  email: z.string().email("Enter a valid email"),
  password: z.string().min(6, "At least 6 characters"),
});

export type AuthInput = z.infer<typeof authSchema>;

export const entrySchema = z
  .object({
    title: z.string().max(120).optional().default(""),
    notes: z.string().max(5000).optional().default(""),
    rating: z.number().min(0).max(5).default(0),
    date: z.string().min(1, "Pick a date"),
    favorite: z.boolean().default(false),
  })
  .refine(
    (v) => (v.title?.trim().length ?? 0) > 0 || (v.notes?.trim().length ?? 0) > 0,
    { message: "Add a title or some notes", path: ["title"] }
  );

export type EntryFormInput = z.infer<typeof entrySchema>;
