import { cn } from "@/lib/utils";
import { INDUSTRY_GROUPS } from "@/core/resume-editor/templates";

export function IndustryPicker({
  selected,
  onSelect,
}: {
  selected: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="space-y-5">
      {INDUSTRY_GROUPS.map((group) => (
        <div key={group.label}>
          <p className="mb-2.5 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {group.label}
          </p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {group.items.map((ind) => {
              const active = selected === ind.id;
              return (
                <button
                  key={ind.id}
                  type="button"
                  onClick={() => onSelect(ind.id)}
                  className={cn(
                    "group flex flex-col items-start gap-1 rounded-xl border p-3.5 text-left transition-all duration-200",
                    active
                      ? "border-primary bg-accent shadow-[0_0_0_1px_var(--color-primary)]"
                      : "border-border bg-card hover:border-primary/40 hover:shadow-[var(--shadow-card)]",
                  )}
                >
                  <span className="text-xl leading-none">{ind.icon}</span>
                  <span
                    className={cn(
                      "text-sm font-medium leading-tight",
                      active ? "text-accent-foreground" : "text-foreground",
                    )}
                  >
                    {ind.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

export function getIndustryLabel(id: string): string {
  for (const g of INDUSTRY_GROUPS) {
    const found = g.items.find((i) => i.id === id);
    if (found) return found.label;
  }
  return id;
}

export function getIndustryIcon(id: string): string {
  for (const g of INDUSTRY_GROUPS) {
    const found = g.items.find((i) => i.id === id);
    if (found) return found.icon;
  }
  return "📄";
}
