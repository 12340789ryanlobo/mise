"use client";

import { useEffect, useState, useCallback } from "react";
import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import Image from "next/image";

const FLAGS: Record<string, string> = {
  Italian: "🇮🇹", Japanese: "🇯🇵", Mexican: "🇲🇽", Indian: "🇮🇳",
  Thai: "🇹🇭", French: "🇫🇷", Chinese: "🇨🇳", American: "🇺🇸",
  British: "🇬🇧", Canadian: "🇨🇦", Greek: "🇬🇷", Spanish: "🇪🇸",
  Moroccan: "🇲🇦", Turkish: "🇹🇷", Vietnamese: "🇻🇳", Korean: "🇰🇷",
  Malaysian: "🇲🇾", Egyptian: "🇪🇬", Jamaican: "🇯🇲", Polish: "🇵🇱",
  Portuguese: "🇵🇹", Irish: "🇮🇪", Kenyan: "🇰🇪", Dutch: "🇳🇱",
  Croatian: "🇭🇷", Tunisian: "🇹🇳", Filipino: "🇵🇭", Russian: "🇷🇺",
};

const REGIONS: { name: string; areas: string[] }[] = [
  { name: "Asia", areas: ["Thai", "Japanese", "Indian", "Chinese", "Malaysian", "Vietnamese", "Korean", "Filipino"] },
  { name: "Europe", areas: ["Italian", "French", "Greek", "Spanish", "British", "Irish", "Croatian", "Polish", "Dutch", "Portuguese", "Russian"] },
  { name: "Middle East & Africa", areas: ["Moroccan", "Egyptian", "Kenyan", "Tunisian", "Turkish"] },
  { name: "Americas", areas: ["Mexican", "American", "Jamaican", "Canadian"] },
];

interface CuisineImage {
  area: string;
  thumbnail: string;
}

export default function PreferencesPage() {
  const { isLoaded, isSignedIn } = useUser();
  const router = useRouter();

  const [cuisineImages, setCuisineImages] = useState<Record<string, string>>({});
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCuisines, setSelectedCuisines] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isLoaded && !isSignedIn) router.push("/sign-in");
  }, [isLoaded, isSignedIn, router]);

  useEffect(() => {
    if (!isSignedIn) return;

    Promise.all([
      fetch("/api/recipes/categories").then((r) => r.json()),
      fetch("/api/preferences").then((r) => r.json()),
    ]).then(([catsData, prefs]) => {
      setCategories((catsData.categories ?? []).map((c: { strCategory: string }) => c.strCategory));
      setSelectedCuisines(prefs.cuisines ?? []);
      setSelectedCategories(prefs.categories ?? []);
      setLoading(false);
    });

    // Fetch a representative dish image for each cuisine using filter-by-area
    const allAreas = REGIONS.flatMap((r) => r.areas);
    Promise.all(
      allAreas.map((area) =>
        fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?a=${encodeURIComponent(area)}`)
          .then((r) => r.json())
          .then((data) => ({
            area,
            thumbnail: data.meals?.[0]?.strMealThumb || "",
          }))
          .catch(() => ({ area, thumbnail: "" }))
      )
    ).then((results: CuisineImage[]) => {
      const map: Record<string, string> = {};
      for (const r of results) {
        if (r.thumbnail) map[r.area] = r.thumbnail;
      }
      setCuisineImages(map);
    });
  }, [isSignedIn]);

  const toggleCuisine = useCallback((c: string) => {
    setSelectedCuisines((prev) =>
      prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]
    );
    setSaved(false);
  }, []);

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

  if (!isLoaded || !isSignedIn || loading) {
    return <div className="flex items-center justify-center min-h-[60vh] text-muted">Loading...</div>;
  }

  return (
    <main className="min-h-screen pb-24">
      {/* Header */}
      <div className="px-16 pt-14 pb-0">
        <p className="text-[0.7rem] uppercase tracking-[3px] text-accent font-semibold mb-3">
          Preferences
        </p>
        <h1 className="font-serif text-5xl font-bold tracking-tight mb-2">
          What do you love to eat?
        </h1>
        <p className="text-muted text-[0.95rem] leading-relaxed max-w-lg">
          Pick the cuisines you're drawn to. We'll use these to find recipes you'll actually want to cook.
        </p>
      </div>

      {/* Cuisine regions */}
      {REGIONS.map((region) => (
        <div key={region.name} className="mt-10 px-16">
          <div className="flex items-center gap-4 mb-5">
            <h2 className="font-serif text-lg font-semibold">{region.name}</h2>
            <div className="flex-1 h-px bg-cream/[0.06]" />
          </div>
          <div className="flex gap-3.5 overflow-x-auto pb-3" style={{ WebkitOverflowScrolling: "touch" }}>
            {region.areas.map((area) => {
              const active = selectedCuisines.includes(area);
              const img = cuisineImages[area];
              return (
                <button
                  key={area}
                  onClick={() => toggleCuisine(area)}
                  className={`relative flex-shrink-0 w-[155px] h-[210px] rounded-2xl overflow-hidden transition-all duration-300 border-2 ${
                    active
                      ? "border-accent shadow-[0_4px_20px_rgba(196,71,42,0.2)]"
                      : "border-transparent hover:-translate-y-1"
                  }`}
                >
                  {img ? (
                    <Image
                      src={img}
                      alt={area}
                      fill
                      className={`object-cover transition-all duration-400 ${
                        active
                          ? "brightness-[0.35] saturate-110"
                          : "brightness-50 saturate-90 hover:brightness-[0.4]"
                      }`}
                      sizes="155px"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-cream/[0.05]" />
                  )}
                  {/* Content */}
                  <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/40 to-transparent">
                    <span className="text-xl block mb-1">{FLAGS[area] || "🌍"}</span>
                    <span className="font-serif text-[0.9rem] font-semibold text-cream">{area}</span>
                  </div>
                  {/* Check ring */}
                  <div
                    className={`absolute top-3 right-3 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-250 backdrop-blur-sm ${
                      active
                        ? "bg-accent border-accent"
                        : "bg-black/20 border-cream/30"
                    }`}
                  >
                    {active && (
                      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3">
                        <path d="M20 6L9 17l-5-5" />
                      </svg>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ))}

      {/* Categories */}
      <div className="mt-14 px-16">
        <div className="flex items-center gap-4 mb-5">
          <h2 className="font-serif text-lg font-semibold">Categories</h2>
          <div className="flex-1 h-px bg-cream/[0.06]" />
        </div>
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
      </div>

      {/* Fixed save bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-dark/90 backdrop-blur-xl border-t border-cream/[0.06] px-16 py-4 flex items-center justify-between z-50">
        <span className="text-sm text-cream/50">
          <strong className="text-accent">{selectedCuisines.length}</strong>
          {" "}cuisine{selectedCuisines.length !== 1 ? "s" : ""} selected
          {selectedCategories.length > 0 && (
            <>
              {" · "}<strong className="text-accent">{selectedCategories.length}</strong>
              {" "}categor{selectedCategories.length !== 1 ? "ies" : "y"}
            </>
          )}
        </span>
        <div className="flex items-center gap-3">
          {saved && <span className="text-sm text-cream/40">Saved!</span>}
          <button
            onClick={handleSave}
            disabled={saving}
            className="bg-accent text-cream px-8 py-3 rounded-xl text-sm font-semibold hover:bg-accent-hover transition-colors disabled:opacity-50"
          >
            {saving ? "Saving…" : "Save Preferences"}
          </button>
        </div>
      </div>
    </main>
  );
}
