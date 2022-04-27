import { IDiscussion } from '../interfaces/discussions/IDiscussion';
import { IDiscussionMessage } from '../interfaces/discussions/IDiscussionMessage';
import { Proposal } from '../interfaces/proposals/Proposal';

export type ItemType = IDiscussion | IDiscussionMessage | Proposal;
