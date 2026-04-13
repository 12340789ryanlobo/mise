"use client";

interface Props {
  categories: string[];
  selected: string;
  onSelect: (cat: string) => void;
}

export default function CategoryPills({ categories, selected, onSelect }: Props) {
  return (
    <div className="flex gap-2.5 flex-wrap">
      {categories.map((cat) => (
        <button
          key={cat}
          onClick={() => onSelect(cat)}
          className={`px-5 py-2.5 rounded-full text-sm transition-all ${
            selected === cat
              ? "bg-accent border-accent text-cream"
              : "bg-cream/[0.04] border border-cream/[0.1] text-cream/55 hover:border-accent/40 hover:text-cream"
          }`}
        >
          {cat}
        </button>
      ))}
    </div>
  );
}
