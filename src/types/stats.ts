import type { PickMethod } from "./pick";

export type HitsByMethod = Record<PickMethod, number>;

export interface Stats {
  total: number;
  winnerAccuracy: number;
  methodAccuracy: number;
  currentStreak: number;
  hitsByMethod: HitsByMethod;
  pending: number;
}
