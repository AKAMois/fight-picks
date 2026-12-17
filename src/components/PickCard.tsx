import type { Pick, PickMethod, PickWinner } from "@/types";

export interface ResultFormState {
  resultWinner: PickWinner;
  resultMethod: PickMethod;
  resultRound: string;
}

interface PickCardProps {
  pick: Pick;
  resolving: boolean;
  busy: boolean;
  resultForm: ResultFormState;
  onStartEdit: (pick: Pick) => void;
  onStartResolve: (pick: Pick) => void;
  onDelete: (id: string) => void;
  onResultChange: (next: ResultFormState) => void;
  onSaveResult: (id: string) => void;
  onCancelResolve: () => void;
}

const inputClass =
  "w-full bg-background border border-border rounded px-3 py-2 text-sm text-foreground placeholder:text-neutral-600 focus:outline-none focus:border-accent";

export function PickCard({
  pick,
  resolving,
  busy,
  resultForm,
  onStartEdit,
  onStartResolve,
  onDelete,
  onResultChange,
  onSaveResult,
  onCancelResolve,
}: PickCardProps) {
  const hit = pick.status === "resolved" && pick.resultWinner === pick.pickWinner;

  return (
    <li className="p-4 space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="font-semibold text-base">
            <span className={pick.pickWinner === "A" ? "text-accent" : ""}>{pick.fighterA}</span>
            <span className="text-muted"> vs </span>
            <span className={pick.pickWinner === "B" ? "text-accent" : ""}>{pick.fighterB}</span>
          </p>
          <p className="text-sm text-muted">
            {pick.weightClass} · Pick: <span className="text-foreground">{pick.pickWinner === "A" ? pick.fighterA : pick.fighterB}</span> · {pick.pickMethod}
            {pick.pickRound ? ` · R${pick.pickRound}` : ""} · Confiança {pick.confidence}/5
          </p>
          {pick.status === "resolved" && (
            <p className="text-sm">
              <span className="text-muted">Resultat: </span>
              <span className={hit ? "text-green-400 font-medium" : "text-red-400 font-medium"}>
                {pick.resultWinner === "A" ? pick.fighterA : pick.fighterB} · {pick.resultMethod ?? "-"}
                {pick.resultRound ? ` · R${pick.resultRound}` : ""}
              </span>
              <span className="ml-2 text-xs uppercase tracking-wide text-muted">{hit ? "Encert" : "Fallada"}</span>
            </p>
          )}
        </div>
        <span
          className={`self-start text-xs uppercase tracking-wide px-2 py-1 rounded border ${
            pick.status === "pending" ? "border-amber-700 text-amber-400" : "border-green-800 text-green-400"
          }`}
        >
          {pick.status === "pending" ? "Pendent" : "Resolt"}
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        <button onClick={() => onStartEdit(pick)} className="text-xs px-3 py-2 rounded border border-border hover:border-foreground transition-colors">
          Editar
        </button>
        <button onClick={() => onStartResolve(pick)} className="text-xs px-3 py-2 rounded border border-border hover:border-accent hover:text-accent transition-colors">
          {pick.status === "resolved" ? "Editar resultat" : "Introduir resultat"}
        </button>
        <button onClick={() => onDelete(pick.id)} className="text-xs px-3 py-2 rounded border border-border hover:border-red-600 hover:text-red-400 transition-colors">
          Esborrar
        </button>
      </div>

      {resolving && (
        <div className="mt-2 bg-background border border-border rounded p-4 space-y-3">
          <p className="text-sm font-semibold uppercase tracking-wide">Resultat real</p>
          <div className="grid sm:grid-cols-3 gap-3">
            <Field label="Guanyador real">
              <select className={inputClass} value={resultForm.resultWinner} onChange={(e) => onResultChange({ ...resultForm, resultWinner: e.target.value as PickWinner })}>
                <option value="A">{pick.fighterA} (A)</option>
                <option value="B">{pick.fighterB} (B)</option>
              </select>
            </Field>
            <Field label="Mètode real">
              <select className={inputClass} value={resultForm.resultMethod} onChange={(e) => onResultChange({ ...resultForm, resultMethod: e.target.value as PickMethod })}>
                <option value="KO/TKO">KO/TKO</option>
                <option value="Submission">Submissió</option>
                <option value="Decision">Decisió</option>
              </select>
            </Field>
            <Field label="Assalt real">
              <select className={inputClass} value={resultForm.resultRound} onChange={(e) => onResultChange({ ...resultForm, resultRound: e.target.value })}>
                <option value="">-</option>
                <option value="1">1</option>
                <option value="2">2</option>
                <option value="3">3</option>
                <option value="4">4</option>
                <option value="5">5</option>
              </select>
            </Field>
          </div>
          <div className="flex gap-2">
            <button onClick={() => onSaveResult(pick.id)} disabled={busy} className="text-sm bg-accent hover:bg-accent-dark disabled:opacity-50 text-white font-semibold px-4 py-2 rounded transition-colors">
              Desa resultat
            </button>
            <button onClick={onCancelResolve} className="text-sm border border-border hover:border-foreground px-4 py-2 rounded transition-colors">
              Cancel·la
            </button>
          </div>
        </div>
      )}
    </li>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block space-y-1">
      <span className="text-xs uppercase tracking-wide text-muted">{label}</span>
      {children}
    </label>
  );
}
