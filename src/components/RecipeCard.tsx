import Link from "next/link";
import Image from "next/image";
import DifficultyBadge from "./DifficultyBadge";
import type { RecipePreview } from "@/lib/types";

export default function RecipeCard({ recipe }: { recipe: RecipePreview }) {
  return (
    <Link href={`/recipe/${recipe.id}`} className="group">
      <div className="bg-cream/[0.03] border border-cream/[0.06] rounded-2xl overflow-hidden transition-all hover:border-cream/[0.12] hover:-translate-y-0.5">
        <div className="relative aspect-square overflow-hidden bg-cream/[0.02]">
          <Image
            src={`${recipe.thumbnail}/preview`}
            alt={recipe.name}
            fill
            className="object-cover scale-105 group-hover:scale-110 transition-transform duration-500"
            sizes="(max-width: 768px) 100vw, 25vw"
          />
        </div>
        <div className="p-4 pb-5">
          <h3 className="font-serif text-sm font-semibold text-cream leading-snug mb-2">
            {recipe.name}
          </h3>
          <div className="flex items-center gap-2">
            {recipe.difficulty && <DifficultyBadge difficulty={recipe.difficulty} />}
            {recipe.area && (
              <span className="text-xs text-cream/[0.35]">{recipe.area}</span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
