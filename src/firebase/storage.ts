import {
  deleteObject,
  getDownloadURL,
  ref,
  uploadBytes,
} from "firebase/storage";
import { v4 as uuid } from "uuid";
import { storage } from "./config";
import type { FoodPhoto } from "@/types/entry";

export async function uploadEntryPhotos(
  userId: string,
  entryId: string,
  files: File[]
): Promise<FoodPhoto[]> {
  const uploads = files.map(async (file) => {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const path = `users/${userId}/entries/${entryId}/${uuid()}-${safeName}`;
    const r = ref(storage, path);
    await uploadBytes(r, file, { contentType: file.type });
    const url = await getDownloadURL(r);
    return { url, path };
  });
  return Promise.all(uploads);
}

export async function deletePhotosByPath(paths: string[]): Promise<void> {
  await Promise.allSettled(
    paths.map((p) => deleteObject(ref(storage, p)).catch(() => undefined))
  );
}
