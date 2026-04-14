"use client";

import { useState, useMemo } from "react";
import { ComposableMap, Geographies, Geography } from "react-simple-maps";
import Link from "next/link";

const GEO_URL = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

const FLAGS: Record<string, string> = {
  Italian: "🇮🇹", Japanese: "🇯🇵", Mexican: "🇲🇽", Indian: "🇮🇳",
  Thai: "🇹🇭", French: "🇫🇷", Chinese: "🇨🇳", American: "🇺🇸",
  British: "🇬🇧", Canadian: "🇨🇦", Greek: "🇬🇷", Spanish: "🇪🇸",
  Moroccan: "🇲🇦", Turkish: "🇹🇷", Vietnamese: "🇻🇳", Korean: "🇰🇷",
  Malaysian: "🇲🇾", Egyptian: "🇪🇬", Jamaican: "🇯🇲", Polish: "🇵🇱",
  Portuguese: "🇵🇹", Irish: "🇮🇪", Kenyan: "🇰🇪", Dutch: "🇳🇱",
  Croatian: "🇭🇷", Tunisian: "🇹🇳", Filipino: "🇵🇭", Russian: "🇷🇺",
};

interface Region {
  name: string;
  cuisines: string[];
}

const REGIONS: Region[] = [
  { name: "Asia", cuisines: ["Thai", "Japanese", "Indian", "Chinese", "Malaysian", "Vietnamese", "Korean", "Filipino"] },
  { name: "Europe", cuisines: ["Italian", "French", "Greek", "Spanish", "British", "Irish", "Croatian", "Polish", "Dutch", "Portuguese", "Russian"] },
  { name: "Middle East & Africa", cuisines: ["Moroccan", "Egyptian", "Kenyan", "Tunisian", "Turkish"] },
  { name: "Americas", cuisines: ["Mexican", "American", "Jamaican", "Canadian"] },
];

// Map country names from TopoJSON to regions using longitude ranges + known names
function getRegionForGeo(geo: { properties: { name: string }; id: string }): string | null {
  const name = geo.properties?.name || "";
  const id = geo.id;

  // Explicit mappings for tricky countries
  const explicitMap: Record<string, string> = {
    "Russia": "Europe", "Turkey": "Middle East & Africa", "Egypt": "Middle East & Africa",
    "Kazakhstan": "Asia", "Georgia": "Europe", "Armenia": "Europe",
    "Azerbaijan": "Europe", "Cyprus": "Europe",
    "Greenland": "Americas", "Papua New Guinea": "Asia", "Australia": "Asia",
    "New Zealand": "Asia", "Indonesia": "Asia", "Timor-Leste": "Asia",
  };
  if (explicitMap[name]) return explicitMap[name];

  // By ISO numeric code ranges + known IDs
  const asiaIds = new Set([
    "004","050","064","096","104","116","144","156","275","356","360",
    "364","368","376","392","398","400","410","414","418","422","458",
    "462","496","512","524","586","608","634","643","682","702","704",
    "760","762","764","784","792","795","860","887",
  ]);
  const europeIds = new Set([
    "008","040","051","056","070","100","112","191","196","203","208",
    "233","246","250","268","276","300","304","348","352","372","380",
    "428","440","442","470","498","499","528","578","616","620","642",
    "643","688","703","705","724","752","756","804","807","826",
  ]);
  const africaMEIds = new Set([
    "012","024","072","108","120","140","148","174","178","180","204",
    "226","231","232","262","266","270","288","324","384","404","426",
    "430","434","450","454","466","478","504","508","516","562","566",
    "624","646","678","686","694","706","710","716","728","729","732",
    "736","748","768","788","800","818","834","854","887",
    "364","368","376","400","414","422","512","634","682","760","784","792",
  ]);
  const americasIds = new Set([
    "028","032","044","052","068","076","084","124","152","170","188",
    "192","212","214","218","222","304","320","328","332","340","388",
    "484","558","591","600","604","630","662","670","740","780","840","858","862",
  ]);

  if (asiaIds.has(id)) return "Asia";
  if (europeIds.has(id)) return "Europe";
  if (africaMEIds.has(id)) return "Middle East & Africa";
  if (americasIds.has(id)) return "Americas";

  return null;
}

export default function CuisineMap() {
  const [activeRegion, setActiveRegion] = useState<Region>(REGIONS[0]);

  return (
    <div>
      {/* Region tabs */}
      <div className="px-12 flex gap-3 mb-6">
        {REGIONS.map((region) => (
          <button
            key={region.name}
            onClick={() => setActiveRegion(region)}
            className={`px-5 py-2 rounded-full text-sm font-medium transition-all ${
              activeRegion.name === region.name
                ? "bg-accent text-cream"
                : "bg-cream/[0.04] border border-cream/[0.08] text-cream/50 hover:text-cream hover:border-cream/20"
            }`}
          >
            {region.name}
          </button>
        ))}
      </div>

      {/* Map */}
      <div className="px-12 mb-8">
        <div className="rounded-2xl overflow-hidden border border-cream/[0.06] bg-cream/[0.02] p-4">
          <ComposableMap
            projectionConfig={{ scale: 140, center: [0, 20] }}
            style={{ width: "100%", height: "auto" }}
          >
            <Geographies geography={GEO_URL}>
              {({ geographies }: { geographies: Array<{ rsmKey: string; id: string; properties: { name: string } }> }) =>
                geographies.map((geo) => {
                  const geoRegion = getRegionForGeo(geo);
                  const isHighlighted = geoRegion === activeRegion.name;

                  return (
                    <Geography
                      key={geo.rsmKey}
                      geography={geo}
                      onClick={() => {
                        if (geoRegion) {
                          const r = REGIONS.find((reg) => reg.name === geoRegion);
                          if (r) setActiveRegion(r);
                        }
                      }}
                      style={{
                        default: {
                          fill: isHighlighted ? "#c4472a" : "rgba(250,247,242,0.08)",
                          stroke: "rgba(250,247,242,0.04)",
                          strokeWidth: 0.4,
                          outline: "none",
                          cursor: geoRegion ? "pointer" : "default",
                          transition: "fill 0.3s ease",
                        },
                        hover: {
                          fill: isHighlighted ? "#d4553a" : "rgba(250,247,242,0.15)",
                          stroke: "rgba(250,247,242,0.08)",
                          strokeWidth: 0.4,
                          outline: "none",
                          cursor: geoRegion ? "pointer" : "default",
                        },
                        pressed: {
                          fill: isHighlighted ? "#a83b24" : "rgba(250,247,242,0.12)",
                          outline: "none",
                        },
                      }}
                    />
                  );
                })
              }
            </Geographies>
          </ComposableMap>
        </div>
      </div>

      {/* Cuisines for selected region */}
      <div className="px-12 mb-5">
        <h3 className="font-serif text-lg font-semibold mb-1">{activeRegion.name}</h3>
        <p className="text-xs text-cream/35">{activeRegion.cuisines.length} cuisines</p>
      </div>
      <div className="px-12 flex gap-3 overflow-x-auto pb-4" style={{ WebkitOverflowScrolling: "touch" }}>
        {activeRegion.cuisines.map((cuisine) => (
          <Link
            key={cuisine}
            href={`/explore?area=${encodeURIComponent(cuisine)}`}
            className="flex-shrink-0 group"
          >
            <div className="w-[110px] bg-cream/[0.04] border border-cream/[0.06] rounded-xl py-5 px-3 text-center hover:border-accent/30 hover:-translate-y-1 transition-all">
              <div className="text-2xl mb-2">{FLAGS[cuisine] || "🌍"}</div>
              <div className="text-xs text-cream/60 font-medium group-hover:text-cream transition-colors">{cuisine}</div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
