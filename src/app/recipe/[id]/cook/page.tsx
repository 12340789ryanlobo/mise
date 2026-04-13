"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import type { Recipe } from "@/lib/types";

export default function CookMode() {
  const params = useParams();
  const router = useRouter();
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    fetch(`/api/recipes/${params.id}`)
      .then((r) => r.json())
      .then((data) => setRecipe(data.recipe));
  }, [params.id]);

  if (!recipe) {
    return <div className="flex items-center justify-center min-h-screen text-muted">Loading...</div>;
  }

  const steps = recipe.instructions
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  const isFirst = step === 0;
  const isLast = step === steps.length - 1;

  const currentStepText = steps[step].toLowerCase();
  const relevantIngredients = recipe.ingredients.filter((ing) =>
    currentStepText.includes(ing.name.toLowerCase())
  );

  return (
    <main className="min-h-screen flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-12 py-5 border-b border-border">
        <button
          onClick={() => router.push(`/recipe/${params.id}`)}
          className="text-sm text-cream/50 hover:text-cream transition-colors"
        >
          ← Back to recipe
        </button>
        <h1 className="font-serif text-lg font-semibold">{recipe.name}</h1>
        <span className="text-sm text-cream/35">
          Step {step + 1} of {steps.length}
        </span>
      </div>

      {/* Step content */}
      <div className="flex-1 flex flex-col items-center justify-center px-12 py-16 max-w-2xl mx-auto">
        <div className="w-16 h-16 rounded-full bg-accent/15 text-accent flex items-center justify-center text-2xl font-bold mb-8">
          {step + 1}
        </div>
        <p className="text-xl text-cream/80 leading-relaxed text-center mb-12">
          {steps[step]}
        </p>

        {relevantIngredients.length > 0 && (
          <div className="w-full bg-cream/[0.03] border border-cream/[0.06] rounded-xl p-6 mb-8">
            <p className="text-xs uppercase tracking-[2px] text-cream/35 font-semibold mb-4">
              Ingredients for this step
            </p>
            <div className="space-y-2">
              {relevantIngredients.map((ing, i) => (
                <div key={i} className="flex justify-between text-sm">
                  <span className="text-cream/80">{ing.name}</span>
                  <span className="text-cream/40">{ing.measure}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="w-full bg-cream/[0.06] rounded-full h-1 mb-8">
          <div
            className="bg-accent h-1 rounded-full transition-all duration-300"
            style={{ width: `${((step + 1) / steps.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between px-12 py-6 border-t border-border">
        <button
          onClick={() => setStep((s) => s - 1)}
          disabled={isFirst}
          className="px-6 py-3 rounded-xl border border-cream/15 text-sm font-medium hover:border-accent hover:bg-accent/10 transition-all disabled:opacity-30 disabled:hover:border-cream/15 disabled:hover:bg-transparent"
        >
          ← Previous
        </button>
        {isLast ? (
          <button
            onClick={() => router.push(`/recipe/${params.id}`)}
            className="px-6 py-3 rounded-xl bg-accent text-cream text-sm font-semibold hover:bg-accent-hover transition-colors"
          >
            Done!
          </button>
        ) : (
          <button
            onClick={() => setStep((s) => s + 1)}
            className="px-6 py-3 rounded-xl bg-accent text-cream text-sm font-semibold hover:bg-accent-hover transition-colors"
          >
            Next Step →
          </button>
        )}
      </div>
    </main>
  );
}
