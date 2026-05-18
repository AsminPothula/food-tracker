import {
  Timestamp,
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "./config";
import type { FoodEntry, FoodEntryDoc, FoodPhoto } from "@/types/entry";
import { startOfNextYear, startOfYear } from "@/lib/date";

const ENTRIES = "foodEntries";

function fromDoc(id: string, d: FoodEntryDoc): FoodEntry {
  return {
    id,
    userId: d.userId,
    title: d.title ?? "",
    notes: d.notes ?? "",
    rating: d.rating ?? 0,
    date: d.date.toDate(),
    photos: d.photos ?? [],
    favorite: Boolean(d.favorite),
    createdAt: d.createdAt?.toDate?.() ?? new Date(),
    updatedAt: d.updatedAt?.toDate?.() ?? new Date(),
  };
}

export async function createEntry(input: {
  userId: string;
  title: string;
  notes: string;
  rating: number;
  date: Date;
  favorite: boolean;
  photos?: FoodPhoto[];
}): Promise<string> {
  const ref = await addDoc(collection(db, ENTRIES), {
    userId: input.userId,
    title: input.title,
    notes: input.notes,
    rating: input.rating,
    date: Timestamp.fromDate(input.date),
    photos: input.photos ?? [],
    favorite: input.favorite,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateEntry(
  id: string,
  patch: Partial<{
    title: string;
    notes: string;
    rating: number;
    date: Date;
    favorite: boolean;
    photos: FoodPhoto[];
  }>
): Promise<void> {
  const data: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (patch.title !== undefined) data.title = patch.title;
  if (patch.notes !== undefined) data.notes = patch.notes;
  if (patch.rating !== undefined) data.rating = patch.rating;
  if (patch.favorite !== undefined) data.favorite = patch.favorite;
  if (patch.photos !== undefined) data.photos = patch.photos;
  if (patch.date !== undefined) data.date = Timestamp.fromDate(patch.date);
  await updateDoc(doc(db, ENTRIES, id), data);
}

export async function deleteEntryDoc(id: string): Promise<void> {
  await deleteDoc(doc(db, ENTRIES, id));
}

export async function listEntriesByYear(
  userId: string,
  year: number
): Promise<FoodEntry[]> {
  const q = query(
    collection(db, ENTRIES),
    where("userId", "==", userId),
    where("date", ">=", Timestamp.fromDate(startOfYear(year))),
    where("date", "<", Timestamp.fromDate(startOfNextYear(year))),
    orderBy("date", "desc")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => fromDoc(d.id, d.data() as FoodEntryDoc));
}

export async function listAllEntries(userId: string): Promise<FoodEntry[]> {
  const q = query(
    collection(db, ENTRIES),
    where("userId", "==", userId),
    orderBy("date", "desc")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => fromDoc(d.id, d.data() as FoodEntryDoc));
}
