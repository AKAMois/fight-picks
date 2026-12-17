"use client";

import { useEffect, useMemo, useState } from "react";
import { LoginScreen } from "@/components/LoginScreen";
import { PickForm, type PickFormState } from "@/components/PickForm";
import { PickList, type PickFilter } from "@/components/PickList";
import { StatsPanel } from "@/components/StatsPanel";
import type { ResultFormState } from "@/components/PickCard";
import { useAuth } from "@/hooks/useAuth";
import { calculateStats } from "@/lib/stats";
import {
  createPick,
  deletePick,
  listPicksByUser,
  resolvePick,
  updatePick,
} from "@/services/picksService";
import type { Confidence, CreatePickInput, Pick, PickRound } from "@/types";

const emptyForm: PickFormState = {
  event: "",
  eventDate: "",
  fighterA: "",
  fighterB: "",
  weightClass: "",
  pickWinner: "A",
  pickMethod: "Decision",
  pickRound: "",
  confidence: "3",
};

const emptyResult: ResultFormState = {
  resultWinner: "A",
  resultMethod: "Decision",
  resultRound: "",
};

function toRound(value: string): PickRound | null {
  if (value === "") return null;
  const n = Number(value);
  if (n === 1 || n === 2 || n === 3 || n === 4 || n === 5) return n;
  return null;
}

function toConfidence(value: string): Confidence {
  const n = Number(value);
  if (n === 1 || n === 2 || n === 3 || n === 4 || n === 5) return n;
  return 3;
}

function pickToForm(pick: Pick): PickFormState {
  return {
    event: pick.event,
    eventDate: pick.eventDate,
    fighterA: pick.fighterA,
    fighterB: pick.fighterB,
    weightClass: pick.weightClass,
    pickWinner: pick.pickWinner,
    pickMethod: pick.pickMethod,
    pickRound: pick.pickRound ? String(pick.pickRound) : "",
    confidence: String(pick.confidence),
  };
}

function resultToForm(pick: Pick): ResultFormState {
  return {
    resultWinner: pick.resultWinner ?? pick.pickWinner,
    resultMethod: pick.resultMethod ?? pick.pickMethod,
    resultRound: pick.resultRound ? String(pick.resultRound) : "",
  };
}

export default function Home() {
  const { user, loading, login, logout } = useAuth();
  const [picks, setPicks] = useState<Pick[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<PickFilter>("all");
  const [form, setForm] = useState<PickFormState>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [resolvingId, setResolvingId] = useState<string | null>(null);
  const [resultForm, setResultForm] = useState<ResultFormState>(emptyResult);

  const userId = user?.uid ?? null;

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    const load = async () => {
      setBusy(true);
      setError(null);
      try {
        const data = await listPicksByUser(userId);
        if (!cancelled) setPicks(data);
      } catch (err) {
        console.error("Error carregant els pronòstics:", err);
        if (!cancelled) setError("No s'han pogut carregar els pronòstics.");
      } finally {
        if (!cancelled) setBusy(false);
      }
    };
    void load();
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const visiblePicks = useMemo(() => (userId ? picks : []), [userId, picks]);
  const stats = useMemo(() => calculateStats(visiblePicks), [visiblePicks]);

  async function refresh() {
    if (!userId) return;
    const data = await listPicksByUser(userId);
    setPicks(data);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!user) return;
    setBusy(true);
    setError(null);
    try {
      const payload: CreatePickInput = {
        userId: user.uid,
        event: form.event.trim(),
        eventDate: form.eventDate,
        fighterA: form.fighterA.trim(),
        fighterB: form.fighterB.trim(),
        weightClass: form.weightClass.trim(),
        pickWinner: form.pickWinner,
        pickMethod: form.pickMethod,
        pickRound: toRound(form.pickRound),
        confidence: toConfidence(form.confidence),
      };
      if (editingId) {
        const { userId: _ownerId, ...updatePayload } = payload;
        void _ownerId;
        await updatePick(editingId, updatePayload);
      } else {
        await createPick(payload);
      }
      setForm(emptyForm);
      setEditingId(null);
      await refresh();
    } catch {
      setError("No s'ha pogut desar el pronòstic.");
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Vols esborrar aquest pronòstic?")) return;
    setBusy(true);
    setError(null);
    try {
      await deletePick(id);
      await refresh();
    } catch {
      setError("No s'ha pogut esborrar el pronòstic.");
    } finally {
      setBusy(false);
    }
  }

  async function handleResolve(id: string) {
    setBusy(true);
    setError(null);
    try {
      await resolvePick(id, {
        resultWinner: resultForm.resultWinner,
        resultMethod: resultForm.resultMethod,
        resultRound: resultForm.resultRound ? Number(resultForm.resultRound) : null,
      });
      setResolvingId(null);
      await refresh();
    } catch {
      setError("No s'ha pogut desar el resultat.");
    } finally {
      setBusy(false);
    }
  }

  function startEdit(pick: Pick) {
    setEditingId(pick.id);
    setForm(pickToForm(pick));
    setResolvingId(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function startResolve(pick: Pick) {
    setResolvingId(pick.id);
    setResultForm(resultToForm(pick));
    setEditingId(null);
  }

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-background text-foreground">
        <p className="text-muted tracking-wide">Carregant...</p>
      </main>
    );
  }

  if (!user) {
    return <LoginScreen onLogin={() => void login()} />;
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border px-4 sm:px-6 py-4 flex items-center justify-between gap-4 sticky top-0 bg-background/95 backdrop-blur z-10">
        <div className="flex items-center gap-3">
          <span className="inline-block h-3 w-3 rounded-full bg-accent" />
          <span className="text-lg font-bold tracking-widest uppercase">Fight Picks</span>
        </div>
        <div className="flex items-center gap-3 sm:gap-4">
          <span className="text-sm text-muted hidden sm:inline truncate max-w-[200px]">
            {user.email ?? user.displayName}
          </span>
          <button
            onClick={() => void logout()}
            className="text-sm border border-border hover:border-accent hover:text-accent px-3 py-2 rounded transition-colors"
          >
            Tanca sessió
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {error && (
          <div className="bg-red-950/40 border border-accent/60 text-red-200 px-4 py-3 rounded text-sm">{error}</div>
        )}

        <StatsPanel stats={stats} />

        <div className="grid lg:grid-cols-5 gap-8">
          <PickForm
            form={form}
            editing={Boolean(editingId)}
            busy={busy}
            onChange={setForm}
            onSubmit={handleSubmit}
            onCancel={() => {
              setEditingId(null);
              setForm(emptyForm);
            }}
          />

          <PickList
            picks={visiblePicks}
            filter={filter}
            resolvingId={resolvingId}
            busy={busy}
            resultForm={resultForm}
            onFilterChange={setFilter}
            onStartEdit={startEdit}
            onStartResolve={startResolve}
            onDelete={(id) => void handleDelete(id)}
            onResultChange={setResultForm}
            onSaveResult={(id) => void handleResolve(id)}
            onCancelResolve={() => setResolvingId(null)}
          />
        </div>
      </div>
    </main>
  );
}
