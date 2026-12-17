export type PickWinner = "A" | "B";

export type PickMethod = "KO/TKO" | "Submission" | "Decision";

export type PickStatus = "pending" | "resolved";

export type PickRound = 1 | 2 | 3 | 4 | 5;

export type Confidence = 1 | 2 | 3 | 4 | 5;

export interface Pick {
  id: string;
  userId: string;
  event: string;
  eventDate: string;
  fighterA: string;
  fighterB: string;
  weightClass: string;
  pickWinner: PickWinner;
  pickMethod: PickMethod;
  pickRound: PickRound | null;
  confidence: Confidence;
  status: PickStatus;
  resultWinner: PickWinner | null;
  resultMethod: PickMethod | null;
  resultRound: number | null;
  createdAt: Date;
}

export interface CreatePickInput {
  userId: string;
  event: string;
  eventDate: string;
  fighterA: string;
  fighterB: string;
  weightClass: string;
  pickWinner: PickWinner;
  pickMethod: PickMethod;
  pickRound: PickRound | null;
  confidence: Confidence;
}

export interface UpdatePickInput {
  event?: string;
  eventDate?: string;
  fighterA?: string;
  fighterB?: string;
  weightClass?: string;
  pickWinner?: PickWinner;
  pickMethod?: PickMethod;
  pickRound?: PickRound | null;
  confidence?: Confidence;
}

export interface ResolvePickInput {
  resultWinner: PickWinner;
  resultMethod: PickMethod;
  resultRound: number | null;
}
