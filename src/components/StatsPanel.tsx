import type { Stats } from "@/types";

interface StatsPanelProps {
  stats: Stats;
}

export function StatsPanel({ stats }: StatsPanelProps) {
  return (
    <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
      <StatCard label="Total" value={String(stats.total)} />
      <StatCard label="Encert guanyador" value={`${stats.winnerAccuracy}%`} accent />
      <StatCard label="Mètode exacte" value={`${stats.methodAccuracy}%`} accent />
      <StatCard label="Ratxa actual" value={String(stats.currentStreak)} />
      <StatCard label="Pendents" value={String(stats.pending)} />
      <div className="bg-panel border border-border rounded p-4">
        <p className="text-xs uppercase tracking-wide text-muted mb-2">Encerts per mètode</p>
        <div className="text-sm space-y-1">
          <div className="flex justify-between">
            <span className="text-muted">KO/TKO</span>
            <span className="font-semibold">{stats.hitsByMethod["KO/TKO"]}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted">Sub.</span>
            <span className="font-semibold">{stats.hitsByMethod.Submission}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted">Dec.</span>
            <span className="font-semibold">{stats.hitsByMethod.Decision}</span>
          </div>
        </div>
      </div>
    </section>
  );
}

function StatCard({ label, value, accent = false }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="bg-panel border border-border rounded p-4">
      <p className="text-xs uppercase tracking-wide text-muted mb-1">{label}</p>
      <p className={`text-2xl font-black ${accent ? "text-accent" : "text-foreground"}`}>{value}</p>
    </div>
  );
}
