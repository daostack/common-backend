import { firestore } from 'firebase-admin';

import { IBaseEntity } from '../IBaseEntity';
import { IModeration } from '../IModeration';
import { IDiscussionFile } from './IDiscussionFile';
import { IDiscussionImage } from './IDiscussionImage';

export interface IDiscussion extends IBaseEntity {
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
  files: IDiscussionFile[];

  /**
   * Image URLs the discussion owner added in discussion creation
   */
  images: IDiscussionImage[];

  /**
   * Users who follow this discussion
   */
  followers: string[];

  /**
   * Moderation object which holds reasons for reporting/hiding the message
   */
  moderation?: IModeration

  /**
   * Number of messages in this discussion
   */
  messageCount: number;

}
