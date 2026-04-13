import { getRecipeById } from "@/lib/mealdb";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import DifficultyBadge from "@/components/DifficultyBadge";

export default async function RecipePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const recipe = await getRecipeById(id);
  if (!recipe) notFound();

  const steps = recipe.instructions
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  const youtubeId = recipe.youtube?.match(
    /(?:youtu\.be\/|youtube\.com\/watch\?v=)([^&\s]+)/
  )?.[1];

  return (
    <main className="min-h-screen">
      {/* Breadcrumb */}
      <div className="px-12 pt-5 text-xs text-cream/35">
        <Link href="/" className="hover:text-accent">Explore</Link>
        <span className="mx-2">›</span>
        <Link href={`/explore?area=${recipe.area}`} className="hover:text-accent">{recipe.area}</Link>
        <span className="mx-2">›</span>
        {recipe.name}
      </div>

      {/* Hero */}
      <div className="grid grid-cols-2 gap-12 px-12 pt-8 pb-12">
        <div className="relative rounded-2xl overflow-hidden">
          <div className="relative aspect-[4/3]">
            <Image src={recipe.thumbnail} alt={recipe.name} fill className="object-cover" sizes="50vw" priority />
          </div>
          <button className="absolute top-4 right-4 bg-black/60 backdrop-blur-sm rounded-full w-11 h-11 flex items-center justify-center hover:bg-accent transition-all">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-cream"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
          </button>
          {youtubeId && (
            <a
              href={recipe.youtube!}
              target="_blank"
              rel="noopener noreferrer"
              className="absolute bottom-4 left-4 bg-black/70 backdrop-blur-sm rounded-lg px-3.5 py-2 flex items-center gap-2 text-sm text-cream hover:bg-accent transition-colors"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="#c4472a"><polygon points="5 3 19 12 5 21 5 3" /></svg>
              Watch video
            </a>
          )}
        </div>

        <div className="pt-2">
          <div className="flex gap-2 mb-4">
            <span className="bg-accent/15 text-[#e8856f] px-3.5 py-1 rounded-full text-xs font-medium">{recipe.area}</span>
            <span className="bg-accent/15 text-[#e8856f] px-3.5 py-1 rounded-full text-xs font-medium">{recipe.category}</span>
            <DifficultyBadge difficulty={recipe.difficulty} />
          </div>
          <h1 className="font-serif text-5xl font-bold tracking-tight leading-tight mb-4">{recipe.name}</h1>
          <p className="text-cream/45 leading-relaxed mb-8">
            {recipe.ingredients.length} ingredients · {steps.length} steps
          </p>
          <Link
            href={`/recipe/${recipe.id}/cook`}
            className="inline-flex items-center gap-2.5 bg-accent text-cream px-7 py-3.5 rounded-xl text-base font-semibold hover:bg-accent-hover transition-colors"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="5 3 19 12 5 21 5 3" /></svg>
            Start Cooking
          </Link>
        </div>
      </div>

      <div className="mx-12 h-px bg-cream/[0.06]" />

      {/* Ingredients */}
      <div className="px-12 py-12">
        <h2 className="font-serif text-2xl font-semibold mb-2">Ingredients</h2>
        <p className="text-sm text-cream/35 mb-8">Check off what you already have</p>
        <div className="grid grid-cols-2 gap-x-12 max-w-2xl">
          {recipe.ingredients.map((ing, i) => (
            <div key={i} className="flex items-center gap-4 py-3.5 border-b border-cream/[0.06]">
              <input type="checkbox" className="w-5 h-5 rounded-md border-2 border-cream/20 bg-transparent accent-accent cursor-pointer" />
              <span className="text-sm text-cream/80">{ing.name}</span>
              <span className="text-sm text-cream/40 ml-auto">{ing.measure}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="mx-12 h-px bg-cream/[0.06]" />

      {/* Instructions */}
      <div className="px-12 py-12">
        <h2 className="font-serif text-2xl font-semibold mb-2">Instructions</h2>
        <p className="text-sm text-cream/35 mb-8">{steps.length} steps · or use cook mode for a guided walkthrough</p>
        <div className="max-w-2xl space-y-7">
          {steps.map((step, i) => (
            <div key={i} className="flex gap-5">
              <div className="w-8 h-8 rounded-full bg-accent/15 text-accent flex items-center justify-center text-sm font-semibold shrink-0 mt-0.5">
                {i + 1}
              </div>
              <p className="text-sm text-cream/65 leading-relaxed">{step}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Cook mode CTA */}
      <div className="mx-12 mb-16 p-8 bg-accent/[0.08] border border-accent/20 rounded-2xl flex items-center justify-between max-w-2xl">
        <div>
          <h3 className="font-serif text-xl font-semibold mb-1">Ready to cook?</h3>
          <p className="text-sm text-cream/40">Follow along step-by-step with cook mode</p>
        </div>
        <Link
          href={`/recipe/${recipe.id}/cook`}
          className="inline-flex items-center gap-2.5 bg-accent text-cream px-6 py-3 rounded-xl text-sm font-semibold hover:bg-accent-hover transition-colors"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="5 3 19 12 5 21 5 3" /></svg>
          Start Cooking
        </Link>
      </div>

      {/* YouTube embed */}
      {youtubeId && (
        <div className="px-12 pb-20">
          <h2 className="font-serif text-2xl font-semibold mb-6">Watch the Video</h2>
          <div className="max-w-2xl aspect-video rounded-2xl overflow-hidden">
            <iframe
              src={`https://www.youtube.com/embed/${youtubeId}`}
              title={recipe.name}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="w-full h-full"
            />
          </div>
        </div>
      )}
    </main>
  );
}
