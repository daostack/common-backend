import { FieldValue, Timestamp } from "firebase-admin/firestore";
import { DISCUSSION_PREDEFINED_TYPES } from "../../enums";
import { File, Link } from "../../schemas";

import { BaseEntity } from "../BaseEntity";
import { Moderation } from "../Moderation";
import { SoftDeleteEntity } from "../SoftDeleteEntity";

export interface Discussion extends BaseEntity, SoftDeleteEntity {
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
   * List of common IDs that are have linked this discussion
   */
  linkedCommonIds: string[];

  /**
   * When was the last message sent in this discussion
   */
  lastMessage: Timestamp;

  /**
   * When was the discussion edited
   */
  editedAt?: Timestamp;

  /**
   * File URLs the discussion owner added in discussion creation
   */
  files: File[];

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
  moderation?: Moderation;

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
  circleVisibilityByCommon: Record<string, string[]> | null;

  hiddenMessageCount?: FieldValue;

  predefinedType?: DISCUSSION_PREDEFINED_TYPES;

  // notion?: {
  //   disabled: boolean;
  //   pageId: string;
  // };

  notionByCommon?: Record<
    string,
    {
      disabled: boolean;
      pageId: string;
    }
  >;
}
