"use client";

import { useEffect } from "react";
import { onAuthChange } from "@/firebase/auth";
import { useAuthStore } from "@/store/authStore";

export function useAuthSubscription() {
  const setUser = useAuthStore((s) => s.setUser);
  useEffect(() => {
    const unsub = onAuthChange((u) => setUser(u));
    return () => unsub();
  }, [setUser]);
}

export function useAuth() {
  return useAuthStore();
}
