"use client";

import { useEffect, useState } from "react";
import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";

const FLAGS: Record<string, string> = {
  Italian: "🇮🇹", Japanese: "🇯🇵", Mexican: "🇲🇽", Indian: "🇮🇳",
  Thai: "🇹🇭", French: "🇫🇷", Chinese: "🇨🇳", American: "🇺🇸",
  British: "🇬🇧", Canadian: "🇨🇦", Greek: "🇬🇷", Spanish: "🇪🇸",
  Moroccan: "🇲🇦", Turkish: "🇹🇷", Vietnamese: "🇻🇳", Korean: "🇰🇷",
  Malaysian: "🇲🇾", Egyptian: "🇪🇬", Jamaican: "🇯🇲", Polish: "🇵🇱",
  Portuguese: "🇵🇹", Irish: "🇮🇪", Kenyan: "🇰🇪", Dutch: "🇳🇱",
  Croatian: "🇭🇷", Tunisian: "🇹🇳", Filipino: "🇵🇭", Russian: "🇷🇺",
};

export default function PreferencesPage() {
  const { isLoaded, isSignedIn } = useUser();
  const router = useRouter();

  const [cuisines, setCuisines] = useState<string[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCuisines, setSelectedCuisines] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (isLoaded && !isSignedIn) router.push("/sign-in");
  }, [isLoaded, isSignedIn, router]);

  useEffect(() => {
    if (!isSignedIn) return;

    Promise.all([
      fetch("/api/recipes/areas").then((r) => r.json()),
      fetch("/api/recipes/categories").then((r) => r.json()),
      fetch("/api/preferences").then((r) => r.json()),
    ]).then(([areasData, catsData, prefs]) => {
      setCuisines(areasData.areas ?? []);
      setCategories((catsData.categories ?? []).map((c: { strCategory: string }) => c.strCategory));
      setSelectedCuisines(prefs.cuisines ?? []);
      setSelectedCategories(prefs.categories ?? []);
    });
  }, [isSignedIn]);

  function toggleCuisine(c: string) {
    setSelectedCuisines((prev) =>
      prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]
    );
    setSaved(false);
  }

  function toggleCategory(c: string) {
    setSelectedCategories((prev) =>
      prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]
    );
    setSaved(false);
  }

  async function handleSave() {
    setSaving(true);
    await fetch("/api/preferences", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cuisines: selectedCuisines, categories: selectedCategories }),
    });
    setSaving(false);
    setSaved(true);
  }

  if (!isLoaded || !isSignedIn) return null;

  return (
    <main className="min-h-screen px-12 py-16">
      <p className="text-xs uppercase tracking-[3px] text-accent font-semibold mb-3">
        Personalize
      </p>
      <h1 className="font-serif text-5xl font-bold tracking-tight mb-2">
        Your Preferences
      </h1>
      <p className="text-muted mb-14 max-w-lg">
        Pick your favorite cuisines and categories. We'll tailor your homepage recommendations.
      </p>

      {/* Cuisines */}
      <section className="mb-14">
        <h2 className="font-serif text-2xl font-semibold mb-6">Favorite Cuisines</h2>
        <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-8 gap-3">
          {cuisines.map((area) => {
            const active = selectedCuisines.includes(area);
            return (
              <button
                key={area}
                onClick={() => toggleCuisine(area)}
                className={`rounded-xl py-6 px-3 text-center transition-all border ${
                  active
                    ? "border-accent bg-accent/10 text-cream"
                    : "border-cream/[0.06] bg-cream/[0.03] text-cream/70 hover:border-cream/20"
                }`}
              >
                <div className="text-2xl mb-2">{FLAGS[area] || "🌍"}</div>
                <div className="text-xs font-medium leading-tight">{area}</div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Categories */}
      <section className="mb-14">
        <h2 className="font-serif text-2xl font-semibold mb-6">Favorite Categories</h2>
        <div className="flex flex-wrap gap-2.5">
          {categories.map((cat) => {
            const active = selectedCategories.includes(cat);
            return (
              <button
                key={cat}
                onClick={() => toggleCategory(cat)}
                className={`px-5 py-2.5 rounded-full text-sm transition-all border ${
                  active
                    ? "border-accent bg-accent/10 text-cream"
                    : "border-cream/[0.1] bg-cream/[0.04] text-cream/55 hover:border-cream/25"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </section>

      {/* Save */}
      <div className="flex items-center gap-4">
        <button
          onClick={handleSave}
          disabled={saving}
          className="bg-accent text-cream px-8 py-3 rounded-lg text-sm font-medium hover:bg-accent-hover transition-colors disabled:opacity-50"
        >
          {saving ? "Saving…" : "Save Preferences"}
        </button>
        {saved && (
          <span className="text-sm text-muted">Saved!</span>
        )}
      </div>
    </main>
  );
}
