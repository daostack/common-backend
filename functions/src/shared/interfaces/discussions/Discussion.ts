import { firestore } from 'firebase-admin';

import { BaseEntity } from '../BaseEntity';
import { Moderation } from '../Moderation';
import { DiscussionFile } from './DiscussionFile';
import { DiscussionImage } from './DiscussionImage';

export interface Discussion extends BaseEntity {
  /**
   * Title of the discussion
   */
  title: string;

  /**
   * Message content
   */
  message: string;

  /**
   * The ID of the user who created the discussion
   */
  ownerId: string;

  /**
   * The ID of the common the discussion was created in
   */
  commonId: string;

  /**
   * Time of creation
   */
  createTime: firestore.Timestamp;

  /**
   * When was the last message sent in this discussion
   */
  lastMessage: firestore.Timestamp;

  /**
   * File URLs the discussion owner added in discussion creation
   */
  files: DiscussionFile[];

  /**
   * Image URLs the discussion owner added in discussion creation
   */
  images: DiscussionImage[];

  /**
   * Users who follow this discussion
   */
  followers: string[];

  /**
   * Moderation object which holds reasons for reporting/hiding the message
   */
  moderation?: Moderation

  /**
   * Number of messages in this discussion
   */
  messageCount: number;

  /**
   * A discussion can be linked to a proposal, if it does - proposalId will exist.
   */
  proposalId?: string;


  /**
   * If array is empty, everyone in common can view.
   * If discussion is attached to a proposal, this field will be not exist.
   */
  circleVisibility?: string[];
}
