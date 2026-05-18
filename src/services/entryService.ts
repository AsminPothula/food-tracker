import {
  createEntry,
  deleteEntryDoc,
  updateEntry,
} from "@/firebase/entries";
import {
  deletePhotosByPath,
  uploadEntryPhotos,
} from "@/firebase/storage";
import type { FoodEntry, FoodPhoto } from "@/types/entry";

export async function createEntryWithPhotos(input: {
  userId: string;
  title: string;
  notes: string;
  rating: number;
  date: Date;
  favorite: boolean;
  files: File[];
}): Promise<string> {
  const id = await createEntry({
    userId: input.userId,
    title: input.title,
    notes: input.notes,
    rating: input.rating,
    date: input.date,
    favorite: input.favorite,
    photos: [],
  });
  if (input.files.length === 0) return id;
  try {
    const photos = await uploadEntryPhotos(input.userId, id, input.files);
    await updateEntry(id, { photos });
    return id;
  } catch (err) {
    await deleteEntryDoc(id).catch(() => undefined);
    throw err;
  }
}

export async function updateEntryWithPhotos(
  entry: FoodEntry,
  patch: {
    title: string;
    notes: string;
    rating: number;
    date: Date;
    favorite: boolean;
    keepPhotos: FoodPhoto[];
    newFiles: File[];
  }
): Promise<void> {
  const removed = entry.photos.filter(
    (p) => !patch.keepPhotos.some((kp) => kp.path === p.path)
  );
  const uploaded = patch.newFiles.length
    ? await uploadEntryPhotos(entry.userId, entry.id, patch.newFiles)
    : [];
  await updateEntry(entry.id, {
    title: patch.title,
    notes: patch.notes,
    rating: patch.rating,
    date: patch.date,
    favorite: patch.favorite,
    photos: [...patch.keepPhotos, ...uploaded],
  });
  if (removed.length) {
    await deletePhotosByPath(removed.map((p) => p.path));
  }
}

export async function deleteEntryWithPhotos(entry: FoodEntry): Promise<void> {
  if (entry.photos.length) {
    await deletePhotosByPath(entry.photos.map((p) => p.path));
  }
  await deleteEntryDoc(entry.id);
}
