import { PickCard, type ResultFormState } from "@/components/PickCard";
import type { Pick } from "@/types";

export type PickFilter = "all" | "pending" | "resolved";

interface PickListProps {
  picks: Pick[];
  filter: PickFilter;
  resolvingId: string | null;
  busy: boolean;
  resultForm: ResultFormState;
  onFilterChange: (filter: PickFilter) => void;
  onStartEdit: (pick: Pick) => void;
  onStartResolve: (pick: Pick) => void;
  onDelete: (id: string) => void;
  onResultChange: (next: ResultFormState) => void;
  onSaveResult: (id: string) => void;
  onCancelResolve: () => void;
}

function formatDate(value: string): string {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("ca-ES", { day: "2-digit", month: "2-digit", year: "numeric" });
}

export function PickList({
  picks,
  filter,
  resolvingId,
  busy,
  resultForm,
  onFilterChange,
  onStartEdit,
  onStartResolve,
  onDelete,
  onResultChange,
  onSaveResult,
  onCancelResolve,
}: PickListProps) {
  const filtered = filter === "all" ? picks : picks.filter((p) => p.status === filter);
  const grouped = new Map<string, Pick[]>();
  for (const pick of filtered) {
    const key = pick.event || "Sense esdeveniment";
    const arr = grouped.get(key) ?? [];
    arr.push(pick);
    grouped.set(key, arr);
  }
  const groups = Array.from(grouped.entries());

  return (
    <section className="lg:col-span-3 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h2 className="text-lg font-bold uppercase tracking-wide">Els meus pronòstics</h2>
        <div className="flex gap-2">
          <FilterBtn active={filter === "all"} onClick={() => onFilterChange("all")}>Tots</FilterBtn>
          <FilterBtn active={filter === "pending"} onClick={() => onFilterChange("pending")}>Pendents</FilterBtn>
          <FilterBtn active={filter === "resolved"} onClick={() => onFilterChange("resolved")}>Resolts</FilterBtn>
        </div>
      </div>

      {groups.length === 0 ? (
        <div className="bg-panel border border-border rounded p-8 text-center text-muted">
          No hi ha pronòstics per mostrar.
        </div>
      ) : (
        groups.map(([eventName, eventPicks]) => (
          <div key={eventName} className="bg-panel border border-border rounded overflow-hidden">
            <div className="px-4 py-3 border-b border-border bg-panel-2 flex items-center justify-between gap-3">
              <h3 className="font-bold uppercase tracking-wide text-sm sm:text-base">{eventName}</h3>
              <span className="text-xs text-muted">{formatDate(eventPicks[0]?.eventDate ?? "")}</span>
            </div>
            <ul className="divide-y divide-border">
              {eventPicks.map((pick) => (
                <PickCard
                  key={pick.id}
                  pick={pick}
                  resolving={resolvingId === pick.id}
                  busy={busy}
                  resultForm={resultForm}
                  onStartEdit={onStartEdit}
                  onStartResolve={onStartResolve}
                  onDelete={onDelete}
                  onResultChange={onResultChange}
                  onSaveResult={onSaveResult}
                  onCancelResolve={onCancelResolve}
                />
              ))}
            </ul>
          </div>
        ))
      )}
    </section>
  );
}

function FilterBtn({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`text-xs uppercase tracking-wide px-3 py-2 rounded border transition-colors ${
        active ? "bg-accent border-accent text-white" : "border-border text-muted hover:border-foreground hover:text-foreground"
      }`}
    >
      {children}
    </button>
  );
}
