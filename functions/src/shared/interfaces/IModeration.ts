import { firestore } from "firebase-admin";

export interface IModeration {
  flag: string;
  reasons: string[];
  moderatorNote: string;
  updatedAt: firestore.Timestamp;
  moderator: string;
  reporter: string;
  countdownPeriod?: number;
  quietEnding?: number;
}
