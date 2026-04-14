"use client";

import { useState } from "react";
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
  // ISO 3166-1 numeric country codes for highlighting
  countryCodes: string[];
}

const REGIONS: Region[] = [
  {
    name: "Asia",
    cuisines: ["Thai", "Japanese", "Indian", "Chinese", "Malaysian", "Vietnamese", "Korean", "Filipino"],
    countryCodes: [
      "764", "392", "356", "156", "458", "704", "410", "608", // TH, JP, IN, CN, MY, VN, KR, PH
      "360", "144", "104", "418", "116", "496", "586", "524", // ID, LK, MM, LA, KH, MN, PK, NP
      "050", "064", // BD, BT
    ],
  },
  {
    name: "Europe",
    cuisines: ["Italian", "French", "Greek", "Spanish", "British", "Irish", "Croatian", "Polish", "Dutch", "Portuguese", "Russian"],
    countryCodes: [
      "380", "250", "300", "724", "826", "372", "191", "616", "528", "620", "643", // IT, FR, GR, ES, GB, IE, HR, PL, NL, PT, RU
      "276", "040", "756", "056", "208", "578", "752", "246", "203", "703", "348", // DE, AT, CH, BE, DK, NO, SE, FI, CZ, SK, HU
      "642", "100", "804", "070", "688", "008", "807", "499", "440", "428", "233", // RO, BG, UA, BA, RS, AL, MK, ME, LT, LV, EE
    ],
  },
  {
    name: "Middle East & Africa",
    cuisines: ["Moroccan", "Egyptian", "Kenyan", "Tunisian", "Turkish"],
    countryCodes: [
      "504", "818", "404", "788", "792", // MA, EG, KE, TN, TR
      "682", "784", "414", "512", "634", "400", "422", "760", "368", "364", // SA, AE, KW, OM, QA, JO, LB, SY, IQ, IR
      "012", "434", "736", "180", "024", "710", "566", "288", "854", "834", // DZ, LY, SD, CD, AO, ZA, NG, GH, BF, TZ
      "800", "508", "384", "694", "324", "768", // UG, MZ, CI, SL, GN, TG
    ],
  },
  {
    name: "Americas",
    cuisines: ["Mexican", "American", "Jamaican", "Canadian"],
    countryCodes: [
      "484", "840", "388", "124", // MX, US, JM, CA
      "076", "032", "152", "170", "604", "862", "218", "068", "600", "858", // BR, AR, CL, CO, PE, VE, EC, BO, PY, UY
      "320", "340", "188", "591", "214", "332", "192", "780", // GT, HN, CR, PA, DO, HT, CU, TT
    ],
  },
];

export default function CuisineMap() {
  const [activeRegion, setActiveRegion] = useState<Region>(REGIONS[0]);

  // Build a set of highlighted country codes for the active region
  const highlightedCodes = new Set(activeRegion.countryCodes);

  function getRegionForCountry(code: string): Region | undefined {
    return REGIONS.find((r) => r.countryCodes.includes(code));
  }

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
              {({ geographies }) =>
                geographies.map((geo) => {
                  const code = geo.id;
                  const isHighlighted = highlightedCodes.has(code);
                  const region = getRegionForCountry(code);

                  return (
                    <Geography
                      key={geo.rsmKey}
                      geography={geo}
                      onClick={() => {
                        if (region) setActiveRegion(region);
                      }}
                      style={{
                        default: {
                          fill: isHighlighted ? "#c4472a" : "rgba(250,247,242,0.08)",
                          stroke: "rgba(250,247,242,0.06)",
                          strokeWidth: 0.5,
                          outline: "none",
                          cursor: region ? "pointer" : "default",
                          transition: "fill 0.3s ease",
                        },
                        hover: {
                          fill: isHighlighted ? "#d4553a" : "rgba(250,247,242,0.15)",
                          stroke: "rgba(250,247,242,0.1)",
                          strokeWidth: 0.5,
                          outline: "none",
                          cursor: region ? "pointer" : "default",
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
      <div className="px-12 mb-6">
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
