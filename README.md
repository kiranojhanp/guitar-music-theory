This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

---

## Refactor: Fretboard feature structure ✅

The project has been reorganized to use a feature-based layout for fretboard-related code. Files were moved to:

- `features/fretboard/components` — small UI components (pattern cards, lists, mini-maps)
- `features/fretboard/lib` — fretboard logic and music theory utilities
- `features/fretboard/constants` — fretboard constants and static data

The project uses a feature-first layout: UI implementations belong to `features/*` while
`components/*` contains only small, framework-agnostic reusable primitives (think shadcn-style)
that can be used across features.

If you want to import tastefully, prefer the feature paths, e.g.:

```ts
import { generateFretboardData } from "@/features/fretboard/lib";
import { STRINGS_NUMBER } from "@/features/fretboard/constants";
import { MiniMapList } from "@/components/scale-patterns/list";
```

This change makes it easier to reason about the fretboard feature and makes future maintenance simpler.

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
