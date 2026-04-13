const config = {
  easy: { label: "Easy", color: "bg-emerald-500/20 text-emerald-400" },
  medium: { label: "Medium", color: "bg-amber-500/20 text-amber-400" },
  advanced: { label: "Advanced", color: "bg-red-500/20 text-red-400" },
};

export default function DifficultyBadge({
  difficulty,
}: {
  difficulty: "easy" | "medium" | "advanced";
}) {
  const { label, color } = config[difficulty];
  return (
    <span className={`text-[0.7rem] font-medium px-2.5 py-1 rounded-full ${color}`}>
      {label}
    </span>
  );
}
