"use client";

import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader2, Mail, Calendar, Star, NotebookPen, Heart } from "lucide-react";
import { useAuthStore } from "@/store/authStore";
import { getUserProfile } from "@/firebase/auth";
import { listAllEntries } from "@/firebase/entries";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDateShort, monthName } from "@/lib/date";

export default function ProfilePage() {
  const user = useAuthStore((s) => s.user);
  const [creationDate, setCreationDate] = useState<Date | null>(null);

  useEffect(() => {
    if (!user) return;
    getUserProfile(user.uid).then((p) => {
      setCreationDate(p?.createdAt ?? null);
    });
  }, [user]);

  const { data: entries, isLoading } = useQuery({
    queryKey: ["allEntries", user?.uid],
    queryFn: () => listAllEntries(user!.uid),
    enabled: Boolean(user?.uid),
  });

  const stats = useMemo(() => {
    const list = entries ?? [];
    const rated = list.filter((e) => e.rating > 0);
    const avg = rated.length ? rated.reduce((s, e) => s + e.rating, 0) / rated.length : 0;
    const favorites = list.filter((e) => e.favorite).length;
    const thisYear = new Date().getFullYear();
    const byMonth = Array.from({ length: 12 }, (_, m) =>
      list.filter((e) => e.date.getFullYear() === thisYear && e.date.getMonth() === m).length
    );
    const recent = [...list]
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
      .slice(0, 5);
    return { total: list.length, avg, favorites, byMonth, recent, thisYear };
  }, [entries]);

  if (!user) return null;

  return (
    <div className="mx-auto max-w-4xl space-y-6 p-4 md:p-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Profile</h1>
        <p className="text-sm text-muted-foreground">Your stats and account info.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Mail className="h-4 w-4 text-muted-foreground" /> Account
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div>
              <div className="text-xs text-muted-foreground">Email</div>
              <div className="font-medium">{user.email}</div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground">Joined</div>
              <div className="font-medium flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                {creationDate ? formatDateShort(creationDate) : "—"}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">At a glance</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
            ) : (
              <div className="grid grid-cols-3 gap-3 text-center">
                <Stat icon={<NotebookPen className="h-4 w-4" />} label="Entries" value={stats.total} />
                <Stat icon={<Star className="h-4 w-4" />} label="Avg rating" value={stats.avg.toFixed(1)} />
                <Stat icon={<Heart className="h-4 w-4" />} label="Favorites" value={stats.favorites} />
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Entries per month — {stats.thisYear}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-6 gap-2 sm:grid-cols-12">
            {stats.byMonth.map((count, i) => {
              const max = Math.max(1, ...stats.byMonth);
              const h = Math.max(6, Math.round((count / max) * 56));
              return (
                <div key={i} className="flex flex-col items-center gap-1">
                  <div
                    className="w-full rounded-md bg-primary/70"
                    style={{ height: `${h}px` }}
                    title={`${count} entries`}
                  />
                  <span className="text-[10px] text-muted-foreground">
                    {monthName(i).slice(0, 3)}
                  </span>
                  <span className="text-[10px] font-medium">{count}</span>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Recent activity</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
          ) : stats.recent.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nothing yet — add your first entry.</p>
          ) : (
            <ul className="divide-y">
              {stats.recent.map((e) => (
                <li key={e.id} className="flex items-center justify-between py-2 text-sm">
                  <div className="min-w-0">
                    <div className="truncate font-medium">{e.title || "Untitled"}</div>
                    <div className="text-xs text-muted-foreground">
                      {formatDateShort(e.date)}
                    </div>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {e.rating > 0 ? `★ ${e.rating}` : "—"}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function Stat({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: number | string;
}) {
  return (
    <div className="rounded-lg bg-muted/40 p-3">
      <div className="mx-auto mb-1 flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-primary">
        {icon}
      </div>
      <div className="text-lg font-semibold">{value}</div>
      <div className="text-[10px] uppercase tracking-wide text-muted-foreground">{label}</div>
    </div>
  );
}
