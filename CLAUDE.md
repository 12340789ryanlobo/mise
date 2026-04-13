# mise

Recipe discovery & cooking companion. Built with Next.js, Tailwind, Clerk, Supabase, TheMealDB API.

## Data Model
- TheMealDB API provides recipe data (search, browse, detail)
- Supabase stores saved recipes per user (saved_recipes table)
- Clerk handles authentication

## Style
- Dark theme: bg #111, text #faf7f2, accent #c4472a
- Fonts: Playfair Display (headings), Inter (body)
- Editorial, kitchen-inspired aesthetic

## API Routes
- /api/recipes/* — proxy TheMealDB calls server-side
- /api/cookbook — CRUD saved recipes in Supabase

## Commands
- bun dev — start dev server
- bun run build — production build
