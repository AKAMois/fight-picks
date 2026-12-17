import type { PickMethod, PickWinner } from "@/types";

export interface PickFormState {
  event: string;
  eventDate: string;
  fighterA: string;
  fighterB: string;
  weightClass: string;
  pickWinner: PickWinner;
  pickMethod: PickMethod;
  pickRound: string;
  confidence: string;
}

interface PickFormProps {
  form: PickFormState;
  editing: boolean;
  busy: boolean;
  onChange: (next: PickFormState) => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  onCancel: () => void;
}

const inputClass =
  "w-full bg-background border border-border rounded px-3 py-2 text-sm text-foreground placeholder:text-neutral-600 focus:outline-none focus:border-accent";

export function PickForm({ form, editing, busy, onChange, onSubmit, onCancel }: PickFormProps) {
  return (
    <section className="lg:col-span-2 bg-panel border border-border rounded p-5 sm:p-6 h-fit">
      <div className="flex items-center justify-between mb-5">
        <h2 className="text-lg font-bold uppercase tracking-wide">
          {editing ? "Editar pronòstic" : "Nou pronòstic"}
        </h2>
        {editing && (
          <button type="button" onClick={onCancel} className="text-xs text-muted hover:text-foreground underline">
            Cancel·la
          </button>
        )}
      </div>
      <form onSubmit={onSubmit} className="space-y-4">
        <Field label="Esdeveniment">
          <input className={inputClass} required value={form.event} onChange={(e) => onChange({ ...form, event: e.target.value })} placeholder="UFC 312" />
        </Field>
        <Field label="Data">
          <input className={inputClass} required type="date" value={form.eventDate} onChange={(e) => onChange({ ...form, eventDate: e.target.value })} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Lluitador A">
            <input className={inputClass} required value={form.fighterA} onChange={(e) => onChange({ ...form, fighterA: e.target.value })} placeholder="Nom" />
          </Field>
          <Field label="Lluitador B">
            <input className={inputClass} required value={form.fighterB} onChange={(e) => onChange({ ...form, fighterB: e.target.value })} placeholder="Nom" />
          </Field>
        </div>
        <Field label="Categoria de pes">
          <input className={inputClass} required value={form.weightClass} onChange={(e) => onChange({ ...form, weightClass: e.target.value })} placeholder="Pes lleuger" />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Guanyador">
            <select className={inputClass} value={form.pickWinner} onChange={(e) => onChange({ ...form, pickWinner: e.target.value as PickWinner })}>
              <option value="A">Lluitador A</option>
              <option value="B">Lluitador B</option>
            </select>
          </Field>
          <Field label="Mètode">
            <select className={inputClass} value={form.pickMethod} onChange={(e) => onChange({ ...form, pickMethod: e.target.value as PickMethod })}>
              <option value="KO/TKO">KO/TKO</option>
              <option value="Submission">Submissió</option>
              <option value="Decision">Decisió</option>
            </select>
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Assalt (opcional)">
            <select className={inputClass} value={form.pickRound} onChange={(e) => onChange({ ...form, pickRound: e.target.value })}>
              <option value="">-</option>
              <option value="1">1</option>
              <option value="2">2</option>
              <option value="3">3</option>
              <option value="4">4</option>
              <option value="5">5</option>
            </select>
          </Field>
          <Field label="Confiança (1-5)">
            <select className={inputClass} value={form.confidence} onChange={(e) => onChange({ ...form, confidence: e.target.value })}>
              <option value="1">1</option>
              <option value="2">2</option>
              <option value="3">3</option>
              <option value="4">4</option>
              <option value="5">5</option>
            </select>
          </Field>
        </div>
        <button
          type="submit"
          disabled={busy}
          className="w-full bg-accent hover:bg-accent-dark disabled:opacity-50 text-white font-bold uppercase tracking-wide py-3 rounded transition-colors"
        >
          {editing ? "Desa els canvis" : "Afegeix pronòstic"}
        </button>
      </form>
    </section>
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
