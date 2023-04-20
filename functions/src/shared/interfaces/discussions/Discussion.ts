import { FieldValue, Timestamp } from 'firebase-admin/firestore';
import { DISCUSSION_PREDEFINED_TYPES } from '../../enums/DISCUSSION';
import { Link } from '../../schemas/link';

import { BaseEntity } from '../BaseEntity';
import { Moderation } from '../Moderation';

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
   * When was the last message sent in this discussion
   */
  lastMessage: Timestamp;

  /**
   * File URLs the discussion owner added in discussion creation
   */
  files: Link[];

  /**
   * Image URLs the discussion owner added in discussion creation
   */
  images: Link[];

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
  proposalId: string | null;


  /**
   * If array is empty, everyone in common can view.
   * If discussion is attached to a proposal, this field is null.
   */
  circleVisibility: string[] | null;

  hiddenMessageCount?: FieldValue;

  predefinedType?: DISCUSSION_PREDEFINED_TYPES;

  /**
   * If the discussion is deleted, this field will be set to the time of deletion
   */
  deletedAt?: Timestamp;
}
