# Nifty Kettle

A personal food tracking & review journal. Track meals, give star ratings, upload photos,
and browse what you ate by year and month. Inspired by Notion, Letterboxd, and Pinterest.

Built with **Next.js 14 (App Router)**, **TypeScript**, **Tailwind**, **shadcn/ui**,
**Framer Motion**, **React Hook Form + Zod**, **TanStack Query**, **Zustand**, and
**Firebase** (Auth + Firestore + Storage).

---

## Quick start

```bash
npm install
cp .env.example .env.local       # fill in Firebase web config
npm run dev                      # http://localhost:3000
```

Requires **Node 16.14+** (project pins **Next 13.5**, which supports your installed
Node 18.3). If you upgrade to Node ≥ 18.17, you can bump to Next 14:
`npm i next@14 eslint-config-next@14`.

> Without a populated `.env.local`, Firebase will fail to initialize and you'll see runtime
> errors on the login/register pages. Fill it in first.

---

## Firebase setup

1. Create a project at <https://console.firebase.google.com>.
2. **Authentication → Sign-in method**: enable **Email/Password**.
3. **Firestore Database**: create in **production mode** (any region).
4. **Storage**: enable (any region; should match Firestore).
5. **Project settings → General → Your apps**: register a **Web app** and copy the config.
6. Paste the values into `.env.local`:

   ```
   NEXT_PUBLIC_FIREBASE_API_KEY=...
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
   NEXT_PUBLIC_FIREBASE_APP_ID=...
   ```

7. **Security rules** — paste the contents of [`firestore.rules`](./firestore.rules) and
   [`storage.rules`](./storage.rules) into the respective Rules tabs in the Firebase console
   and publish.

8. **Firestore composite index** — the first time you load the dashboard, Firestore will
   either auto-create the index for `(userId ASC, date DESC)` on `foodEntries`, or it will
   throw an error with a one-click link to create it. You can also pre-deploy with the
   Firebase CLI using [`firestore.indexes.json`](./firestore.indexes.json).

---

## Data model

`foodEntries/{entryId}`:

```ts
{
  userId: string,
  title: string,
  notes: string,
  rating: number,        // 0–5
  date: Timestamp,
  photos: { url: string, path: string }[],
  favorite: boolean,
  createdAt: Timestamp,
  updatedAt: Timestamp,
}
```

`users/{uid}`: `{ email, createdAt }` (written on signup).

Year and month are derived from `date` at query time — no nested collections.

---

## Project layout

```
src/
  app/                  Next.js App Router pages
    login/  register/   public auth pages
    dashboard/          protected (auth required)
      profile/
  components/
    ui/                 shadcn-style primitives
    layout/             sidebar + mobile nav
    dashboard/          year selector, search, filters, cards
    entries/            form, modal, image uploader, carousel
  firebase/             config + thin SDK wrappers (auth, entries, storage)
  services/             higher-level orchestrations (upload + write + rollback)
  hooks/                useAuth, useRequireAuth, useEntries (React Query)
  store/                Zustand stores (auth + UI)
  lib/                  date helpers, validators (Zod), cn
  types/                shared TypeScript types
```

---

## Deploy to Vercel

1. Push the repo to GitHub.
2. Import into Vercel.
3. Add the same `NEXT_PUBLIC_FIREBASE_*` env vars in **Project Settings → Environment Variables**.
4. Deploy. No build customization needed.
5. Back in Firebase → Authentication → Settings → Authorized domains, add your Vercel domain.

---

## Scripts

- `npm run dev` — local dev server
- `npm run build` — production build
- `npm run start` — run production build
- `npm run lint` — Next/ESLint
- `npm run typecheck` — strict TypeScript check
