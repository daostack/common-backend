import { firestore } from 'firebase-admin';
import { MODERATION_FLAGS } from '../enums/MODERATION_FLAGS';
export interface IModeration {
  flag: MODERATION_FLAGS;
  reasons: string[];
  moderatorNote: string;
  updatedAt: firestore.Timestamp;
  moderator: string;
  reporter: string;
  countdownPeriod?: number;
  quietEnding?: number;
}
