import { Timestamp } from "firebase-admin/firestore";
import { Link } from "../../schemas";
import { BaseEntity } from "../BaseEntity";

import { Moderation } from "../Moderation";
import { DiscussionMessageTag } from "./DiscussionMessageTag";

export type DiscussionMessage = BaseEntity & {
  /**
   * ID of the common which is associated with the parent discussion of this message
   */
  commonId: string;

  /**
   * ID of the parent discussion of this message, could be a Discussion ID, or a Proposal ID
   */
  discussionId: string;

  /**
   * The name of the creator of the message
   */
  ownerName: string;

  /**
   * The content of the message
   */
  text: string;

  /**
   * Image URLs of the user's avatar
   */
  ownerAvatar: string;

  /**
   * Moderation object which holds reasons for reporting/hiding the message
   */
  moderation?: Moderation;

  /**
   * if this message is a reply to another discussionMessage
   */
  parentId?: string;

  /**
   * Collection of images
   */
  images?: Link[];

  files?: Link[];

  /**
   * Collection of user names that are tagged in this message
   */
  tags?: DiscussionMessageTag[];

  editedAt?: Timestamp;

  mentions: string[];

  isSystemMessage?: boolean;
} & (
    | {
        /**
         * The ID of the creator of the message
         */
        ownerId: string;
        ownerType: "user";
      }
    | {
        ownerType: "system";
      }
  );
