import { firestore } from 'firebase-admin';

import { Moderation } from '../Moderation';
import { DiscussionMessageImage } from './DiscussionMessageImage'
import { DiscussionMessageTag } from './DiscussionMessageTag'

export interface DiscussionMessage {

  /**
   * ID of the common which is associated with the parent discussion of this message
   */
  commonId: string;

  /**
   * ID of the parent discussion of this message, could be a Discussion ID, or a Proposal ID 
   */
  discussionId: string;

  /**
   * The ID of the creator of the message
   */
  ownerId: string;

  /**
   * The name of the creator of the message
   */
  ownerName: string;

  /**
   * The content of the message
   */
  text: string;

  /**
   * Time of creation
   */
  createTime: firestore.Timestamp;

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
  images?: DiscussionMessageImage[];

  /**
   * Collection of user names that are tagged in this message
   */
  tags?: DiscussionMessageTag[];

}
