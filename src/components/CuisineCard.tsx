import Link from "next/link";

const FLAGS: Record<string, string> = {
  Italian: "🇮🇹", Japanese: "🇯🇵", Mexican: "🇲🇽", Indian: "🇮🇳",
  Thai: "🇹🇭", French: "🇫🇷", Chinese: "🇨🇳", American: "🇺🇸",
  British: "🇬🇧", Canadian: "🇨🇦", Greek: "🇬🇷", Spanish: "🇪🇸",
  Moroccan: "🇲🇦", Turkish: "🇹🇷", Vietnamese: "🇻🇳", Korean: "🇰🇷",
  Malaysian: "🇲🇾", Egyptian: "🇪🇬", Jamaican: "🇯🇲", Polish: "🇵🇱",
  Portuguese: "🇵🇹", Irish: "🇮🇪", Kenyan: "🇰🇪", Dutch: "🇳🇱",
  Croatian: "🇭🇷", Tunisian: "🇹🇳", Filipino: "🇵🇭", Russian: "🇷🇺",
};

export default function CuisineCard({ area }: { area: string }) {
  return (
    <Link
      href={`/explore?area=${encodeURIComponent(area)}`}
      className="bg-cream/[0.03] border border-cream/[0.06] rounded-xl py-7 px-4 text-center hover:border-accent/30 hover:-translate-y-0.5 transition-all"
    >
      <div className="text-3xl mb-2.5">{FLAGS[area] || "🌍"}</div>
      <div className="text-sm text-cream/70 font-medium">{area}</div>
    </Link>
  );
}
