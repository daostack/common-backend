import { Timestamp } from "firebase-admin/firestore";
import { MODERATION_FLAGS } from "../enums";

export interface Moderation {
  flag: MODERATION_FLAGS;
  reasons: string[];
  moderatorNote: string | null;
  updatedAt: Timestamp | null;
  moderator: string[];
  reporter: string | null;
}
