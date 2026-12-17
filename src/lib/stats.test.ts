import { describe, expect, it } from "vitest";
import {
  calculateCurrentStreak,
  calculateHitsByMethod,
  calculateMethodAccuracy,
  calculatePendingCount,
  calculateStats,
  calculateWinnerAccuracy,
} from "@/lib/stats";
import type { Pick } from "@/types";

const makePick = (overrides: Partial<Pick> = {}): Pick => ({
  id: "pick-1",
  userId: "user-1",
  event: "UFC 312",
  eventDate: "2026-02-07T00:00:00.000Z",
  fighterA: "Fighter A",
  fighterB: "Fighter B",
  weightClass: "Lightweight",
  pickWinner: "A",
  pickMethod: "Decision",
  pickRound: null,
  confidence: 3,
  status: "resolved",
  resultWinner: "A",
  resultMethod: "Decision",
  resultRound: null,
  createdAt: new Date("2026-02-01T00:00:00.000Z"),
  ...overrides,
});

const at = (day: number): Date => new Date(`2026-02-0${day}T00:00:00.000Z`);

describe("calculateStats", () => {
  it("returns zeroed stats for an empty list", () => {
    expect(calculateStats([])).toEqual({
      total: 0,
      winnerAccuracy: 0,
      methodAccuracy: 0,
      currentStreak: 0,
      hitsByMethod: { "KO/TKO": 0, Submission: 0, Decision: 0 },
      pending: 0,
    });
  });

  it("counts pending picks without affecting accuracy", () => {
    const picks = [
      makePick({
        id: "pending-1",
        status: "pending",
        resultWinner: null,
        resultMethod: null,
      }),
      makePick({
        id: "pending-2",
        status: "pending",
        resultWinner: null,
        resultMethod: null,
      }),
    ];

    expect(calculateStats(picks)).toEqual({
      total: 2,
      winnerAccuracy: 0,
      methodAccuracy: 0,
      currentStreak: 0,
      hitsByMethod: { "KO/TKO": 0, Submission: 0, Decision: 0 },
      pending: 2,
    });
  });

  it("calculates all metrics for a mixed list", () => {
    const picks = [
      makePick({ id: "1", createdAt: at(1) }),
      makePick({
        id: "2",
        createdAt: at(2),
        pickWinner: "B",
        pickMethod: "KO/TKO",
        resultWinner: "A",
        resultMethod: "KO/TKO",
      }),
      makePick({
        id: "3",
        createdAt: at(3),
        pickMethod: "Submission",
        resultMethod: "Decision",
      }),
      makePick({
        id: "4",
        createdAt: at(4),
        status: "pending",
        resultWinner: null,
        resultMethod: null,
      }),
    ];

    expect(calculateStats(picks)).toEqual({
      total: 4,
      winnerAccuracy: 66.67,
      methodAccuracy: 33.33,
      currentStreak: 1,
      hitsByMethod: { "KO/TKO": 0, Submission: 0, Decision: 1 },
      pending: 1,
    });
  });

  it("rounds percentages to two decimals", () => {
    const picks = [
      makePick({ id: "1", createdAt: at(1) }),
      makePick({
        id: "2",
        createdAt: at(2),
        pickMethod: "Submission",
        resultMethod: "Decision",
      }),
      makePick({
        id: "3",
        createdAt: at(3),
        pickWinner: "B",
        resultWinner: "A",
      }),
    ];

    expect(calculateWinnerAccuracy(picks)).toBe(66.67);
    expect(calculateMethodAccuracy(picks)).toBe(33.33);
  });
});

describe("accuracy edge cases", () => {
  it("ignores resolved picks without a result", () => {
    const picks = [
      makePick({ resultWinner: null, resultMethod: null }),
    ];

    expect(calculateStats(picks)).toEqual({
      total: 1,
      winnerAccuracy: 0,
      methodAccuracy: 0,
      currentStreak: 0,
      hitsByMethod: { "KO/TKO": 0, Submission: 0, Decision: 0 },
      pending: 0,
    });
  });

  it("does not count an exact method when the winner is wrong", () => {
    const picks = [
      makePick({
        pickWinner: "B",
        pickMethod: "KO/TKO",
        resultWinner: "A",
        resultMethod: "KO/TKO",
      }),
    ];

    expect(calculateWinnerAccuracy(picks)).toBe(0);
    expect(calculateMethodAccuracy(picks)).toBe(0);
    expect(calculateHitsByMethod(picks)).toEqual({
      "KO/TKO": 0,
      Submission: 0,
      Decision: 0,
    });
  });

  it("returns full accuracy when every resolved pick is an exact hit", () => {
    const picks = [
      makePick({ id: "1", createdAt: at(1) }),
      makePick({
        id: "2",
        createdAt: at(2),
        pickMethod: "Submission",
        resultMethod: "Submission",
      }),
    ];

    expect(calculateWinnerAccuracy(picks)).toBe(100);
    expect(calculateMethodAccuracy(picks)).toBe(100);
  });
});

describe("calculateCurrentStreak", () => {
  it("orders by createdAt and counts trailing winner hits", () => {
    const picks = [
      makePick({
        id: "pending",
        createdAt: at(4),
        status: "pending",
        resultWinner: null,
        resultMethod: null,
      }),
      makePick({ id: "latest-hit", createdAt: at(3) }),
      makePick({
        id: "first-miss",
        createdAt: at(1),
        pickWinner: "B",
        resultWinner: "A",
      }),
      makePick({ id: "middle-hit", createdAt: at(2) }),
    ];

    expect(calculateCurrentStreak(picks)).toBe(2);
  });

  it("resets to zero when the latest resolved pick is a miss", () => {
    const picks = [
      makePick({ id: "1", createdAt: at(1) }),
      makePick({
        id: "2",
        createdAt: at(2),
        pickWinner: "B",
        resultWinner: "A",
      }),
      makePick({
        id: "3",
        createdAt: at(3),
        status: "pending",
        resultWinner: null,
        resultMethod: null,
      }),
    ];

    expect(calculateCurrentStreak(picks)).toBe(0);
  });

  it("does not mutate the input list", () => {
    const picks = [
      makePick({ id: "1", createdAt: at(2) }),
      makePick({ id: "2", createdAt: at(1) }),
    ];
    const originalOrder = picks.map((pick) => pick.id);

    calculateCurrentStreak(picks);

    expect(picks.map((pick) => pick.id)).toEqual(originalOrder);
  });
});

describe("calculateHitsByMethod and calculatePendingCount", () => {
  it("groups exact hits by the predicted method", () => {
    const picks = [
      makePick({ id: "1", pickMethod: "Decision", resultMethod: "Decision" }),
      makePick({
        id: "2",
        pickMethod: "KO/TKO",
        resultMethod: "KO/TKO",
      }),
      makePick({
        id: "3",
        pickMethod: "Submission",
        resultMethod: "Decision",
      }),
      makePick({
        id: "4",
        status: "pending",
        resultWinner: null,
        resultMethod: null,
      }),
    ];

    expect(calculateHitsByMethod(picks)).toEqual({
      "KO/TKO": 1,
      Submission: 0,
      Decision: 1,
    });
    expect(calculatePendingCount(picks)).toBe(1);
  });
});
