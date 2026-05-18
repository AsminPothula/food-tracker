import type { Timestamp } from "firebase/firestore";

export interface FoodPhoto {
  url: string;
  path: string;
}

export interface FoodEntry {
  id: string;
  userId: string;
  title: string;
  notes: string;
  rating: number;
  date: Date;
  photos: FoodPhoto[];
  favorite: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface FoodEntryDoc {
  userId: string;
  title: string;
  notes: string;
  rating: number;
  date: Timestamp;
  photos: FoodPhoto[];
  favorite: boolean;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}
