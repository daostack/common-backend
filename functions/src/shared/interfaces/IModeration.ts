import { firestore } from 'firebase-admin';
import { IDiscussion } from './IDiscussion';
import { IDiscussionMessage } from './IDiscussionMessage';
import { IProposalEntity } from './IProposalEntity';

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

export type ItemType = IDiscussion | IDiscussionMessage | IProposalEntity;
