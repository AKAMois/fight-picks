import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
  type DocumentData,
  type QueryDocumentSnapshot,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import type {
  CreatePickInput,
  Pick,
  ResolvePickInput,
  UpdatePickInput,
} from "@/types";

const PICKS_COLLECTION = "picks";

function toDate(value: unknown): Date {
  if (value instanceof Timestamp) {
    return value.toDate();
  }
  if (value instanceof Date) {
    return value;
  }
  if (typeof value === "string" || typeof value === "number") {
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed;
    }
  }
  return new Date(0);
}

function mapPick(snapshot: QueryDocumentSnapshot<DocumentData>): Pick {
  const data = snapshot.data();

  return {
    id: snapshot.id,
    userId: String(data.userId ?? ""),
    event: String(data.event ?? ""),
    eventDate: String(data.eventDate ?? ""),
    fighterA: String(data.fighterA ?? ""),
    fighterB: String(data.fighterB ?? ""),
    weightClass: String(data.weightClass ?? ""),
    pickWinner: data.pickWinner === "B" ? "B" : "A",
    pickMethod:
      data.pickMethod === "Submission" || data.pickMethod === "Decision"
        ? data.pickMethod
        : "KO/TKO",
    pickRound:
      typeof data.pickRound === "number" &&
      data.pickRound >= 1 &&
      data.pickRound <= 5
        ? (data.pickRound as Pick["pickRound"])
        : null,
    confidence:
      typeof data.confidence === "number" &&
      data.confidence >= 1 &&
      data.confidence <= 5
        ? (data.confidence as Pick["confidence"])
        : 3,
    status: data.status === "resolved" ? "resolved" : "pending",
    resultWinner:
      data.resultWinner === "A" || data.resultWinner === "B"
        ? data.resultWinner
        : null,
    resultMethod:
      data.resultMethod === "KO/TKO" ||
      data.resultMethod === "Submission" ||
      data.resultMethod === "Decision"
        ? data.resultMethod
        : null,
    resultRound:
      typeof data.resultRound === "number" ? data.resultRound : null,
    createdAt: toDate(data.createdAt),
  };
}

export async function createPick(input: CreatePickInput): Promise<string> {
  const docRef = await addDoc(collection(db, PICKS_COLLECTION), {
    ...input,
    status: "pending",
    resultWinner: null,
    resultMethod: null,
    resultRound: null,
    createdAt: serverTimestamp(),
  });

  return docRef.id;
}

export async function listPicksByUser(userId: string): Promise<Pick[]> {
  const picksQuery = query(
    collection(db, PICKS_COLLECTION),
    where("userId", "==", userId),
  );

  const snapshot = await getDocs(picksQuery);
  return snapshot.docs
    .map(mapPick)
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

export async function updatePick(
  pickId: string,
  input: UpdatePickInput,
): Promise<void> {
  await updateDoc(doc(db, PICKS_COLLECTION, pickId), { ...input });
}

export async function deletePick(pickId: string): Promise<void> {
  await deleteDoc(doc(db, PICKS_COLLECTION, pickId));
}

export async function resolvePick(
  pickId: string,
  input: ResolvePickInput,
): Promise<void> {
  await updateDoc(doc(db, PICKS_COLLECTION, pickId), {
    ...input,
    status: "resolved",
  });
}
