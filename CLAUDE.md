# saveur

Recipe discovery & cooking companion. Browse recipes visually, prep with clarity, cook step-by-step. Save favorites to your personal cookbook.

**After every code change, update this file to reflect the current state of the project.**

## Tech Stack
- Next.js 16 (App Router) + Tailwind CSS v4
- Clerk v7 for authentication
- Supabase for per-user data storage
- TheMealDB API for recipe data (free, no key)
- Vercel for deployment
- bun as package manager

## Data Model

### External API (TheMealDB)
- Recipes: name, category, area/cuisine, instructions, ingredients (1-20), measures, thumbnail, YouTube link
- Categories: Beef, Chicken, Seafood, Pasta, Dessert, Vegetarian, Breakfast, Side, Lamb, etc.
- Areas/Cuisines: Italian, Japanese, Thai, Mexican, Indian, French, Chinese, etc.

### Supabase Tables
- `saved_recipes` — user_id, recipe_id, recipe_name, recipe_thumbnail, category, area, difficulty, saved_at. Unique on (user_id, recipe_id). RLS enabled.
- `user_preferences` — user_id (unique), cuisines (text[]), categories (text[]), updated_at. RLS enabled.

### Clerk
- Handles sign-up, sign-in, sign-out
- Stores user identity (email, name, avatar)
- Connected to Supabase via JWT (user_id = Clerk sub claim)

## Pages & Routes
- `/` — Homepage: hero, search, category cards, recommended (if prefs set), popular recipes, world map cuisines
- `/explore` — Infinite scroll recipe grid with category + difficulty filters
- `/explore?area=X` — Filtered by cuisine area
- `/search?q=X` — Search results
- `/category/[slug]` — Category filtered recipes (24 recipes)
- `/recipe/[id]` — Recipe detail: photo, video, ingredients checklist, instructions, cook mode CTA
- `/recipe/[id]/cook` — Step-by-step cook mode with progress bar
- `/cookbook` — User's saved recipes (auth required)
- `/preferences` — Pick favorite cuisines (photo cards by region) and categories
- `/sign-in`, `/sign-up` — Clerk auth pages

## API Routes (server-side, proxy TheMealDB)
- `GET /api/recipes/search?q=` — search by name
- `GET /api/recipes/random` — 10 random recipes
- `GET /api/recipes/[id]` — recipe detail by ID
- `GET /api/recipes/categories` — list all categories
- `GET /api/recipes/areas` — list all cuisines
- `GET /api/recipes/letter?l=` — search by first letter (used for infinite scroll)
- `GET /api/recipes/area?a=` — filter by area with full details (up to 24)
- `GET /api/cookbook` — list saved recipes (auth required)
- `POST /api/cookbook` — save a recipe (auth required)
- `DELETE /api/cookbook` — unsave a recipe (auth required)
- `GET /api/preferences` — get user preferences (auth required)
- `POST /api/preferences` — upsert preferences (auth required)

## Key Components
- `Nav` — navigation with Clerk auth (Show when signed-in/out)
- `RecipeCard` — recipe thumbnail + name + difficulty badge
- `DifficultyBadge` — Easy/Medium/Advanced color-coded badge
- `DifficultyFilter` — difficulty pill filters with expandable grid
- `SaveButton` — optimistic bookmark toggle (redirects to sign-in if unauthenticated)
- `SearchBar` — search form navigating to /search
- `CuisineMap` — interactive world map (react-simple-maps) with region tabs + cuisine cards
- `CategoryPills` — interactive filter pills

## Key Libraries
- `@clerk/nextjs` v7 — auth (uses `<Show when="...">` API, not old SignedIn/SignedOut)
- `@supabase/supabase-js` — database client
- `react-simple-maps` — world map visualization
- `next/font/google` — Inter + Playfair Display

## Style
- Dark theme: bg `#111`, text `#faf7f2` (cream), accent `#c4472a` (deep red)
- Fonts: Playfair Display (serif headings), Inter (sans body)
- CSS tokens in globals.css @theme: cream, dark, accent, accent-hover, muted, subtle, border
- Editorial, kitchen-inspired aesthetic

## Lib Utilities
- `src/lib/mealdb.ts` — TheMealDB API client (all fetch functions)
- `src/lib/supabase.ts` — Supabase service client
- `src/lib/types.ts` — shared TypeScript types
- `src/lib/difficulty.ts` — derives easy/medium/advanced from ingredient count + instruction length
- `src/lib/parse-steps.ts` — smart instruction parser (handles numbered steps, paragraphs, fragments)

## Commands
- `bun dev` — start dev server
- `bun run build` — production build
- `bun run lint` — run eslint
