import { firestore } from 'firebase-admin';

import { IModeration } from '../IModeration';
import { IDiscussionMessageImage } from './IDiscussionMessageImage'
import { IDiscussionMessageTag } from './IDiscussionMessageTag'

export interface IDiscussionMessage {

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
  moderation?: IModeration;

  /**
   * if this message is a reply to another discussionMessage
   */
  parentId?: string;

  /**
   * Collection of images
   */
  images?: IDiscussionMessageImage[];

  /**
   * Collection of user names that are tagged in this message
   */
  tags?: IDiscussionMessageTag[];

}
