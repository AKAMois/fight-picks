import type { HitsByMethod, Pick, Stats } from "@/types";

export function isResolvedPick(pick: Pick): boolean {
  return pick.status === "resolved" && pick.resultWinner !== null;
}

export function isWinnerHit(pick: Pick): boolean {
  return isResolvedPick(pick) && pick.pickWinner === pick.resultWinner;
}

export function isExactMethodHit(pick: Pick): boolean {
  return (
    isWinnerHit(pick) &&
    pick.resultMethod !== null &&
    pick.pickMethod === pick.resultMethod
  );
}

const toPercentage = (hits: number, total: number): number =>
  total === 0 ? 0 : Math.round((hits / total) * 10000) / 100;

export function getResolvedPicks(picks: readonly Pick[]): Pick[] {
  return picks.filter(isResolvedPick);
}

export function calculateWinnerAccuracy(picks: readonly Pick[]): number {
  const resolved = getResolvedPicks(picks);
  return toPercentage(resolved.filter(isWinnerHit).length, resolved.length);
}

export function calculateMethodAccuracy(picks: readonly Pick[]): number {
  const resolved = getResolvedPicks(picks);
  return toPercentage(
    resolved.filter(isExactMethodHit).length,
    resolved.length,
  );
}

export function calculateCurrentStreak(picks: readonly Pick[]): number {
  const chronological = getResolvedPicks(picks).sort(
    (a, b) => a.createdAt.getTime() - b.createdAt.getTime(),
  );

  let streak = 0;
  for (let index = chronological.length - 1; index >= 0; index -= 1) {
    if (!isWinnerHit(chronological[index])) {
      break;
    }
    streak += 1;
  }

  return streak;
}

export function calculateHitsByMethod(picks: readonly Pick[]): HitsByMethod {
  const hits: HitsByMethod = { "KO/TKO": 0, Submission: 0, Decision: 0 };

  for (const pick of picks) {
    if (isExactMethodHit(pick)) {
      hits[pick.pickMethod] += 1;
    }
  }

  return hits;
}

export function calculatePendingCount(picks: readonly Pick[]): number {
  return picks.filter((pick) => pick.status === "pending").length;
}

export function calculateStats(picks: readonly Pick[]): Stats {
  return {
    total: picks.length,
    winnerAccuracy: calculateWinnerAccuracy(picks),
    methodAccuracy: calculateMethodAccuracy(picks),
    currentStreak: calculateCurrentStreak(picks),
    hitsByMethod: calculateHitsByMethod(picks),
    pending: calculatePendingCount(picks),
  };
}
