import { Timestamp } from "firebase-admin/firestore";
import { Link } from "../../schemas";
import { BaseEntity } from "../BaseEntity";

import { Moderation } from "../Moderation";
import { DiscussionMessageTag } from "./DiscussionMessageTag";
import { FeedObjectTypes } from "../commons";

export type DiscussionMessage = UserDiscussionMessage | SystemDiscussionMessage;

export enum SystemDiscussionMessageType {
  CommonMemberAdded = "common-member-added",
  CommonEdited = "common-edited",
  CommonDeleted = "common-deleted",
  CommonCreated = "common-created",
  FeedItemCreated = "feed-item-created",
  FeedItemDeleted = "feed-item-deleted",
  StreamCreatedInternal = "stream-created-internal",
}

export enum DiscussionMessageOwnerType {
  User = "user",
  System = "system",
}

type SystemDiscussionMessage =
  | CommonCreatedSystemMessage
  | CommonMemberAddedSystemMessage
  | CommonEditedSystemMessage
  | CommonFeedItemCreatedSystemMessage
  | CommonFeedItemDeletedSystemMessage
  | StreamCreatedInternalSystemMessage
  | CommonDeletedSystemMessage;

type CommonCreatedSystemMessage = BaseSystemDiscussionMessage & {
  systemMessageType: SystemDiscussionMessageType.CommonCreated;
  systemMessageData: {
    commonType: "space" | "common";
    commonId: string;
    userId: string;
  };
};

type CommonMemberAddedSystemMessage = BaseSystemDiscussionMessage & {
  systemMessageType: SystemDiscussionMessageType.CommonMemberAdded;
  systemMessageData: {
    commonType: "space" | "common";
    commonId: string;
    userId: string;
  };
};

type CommonEditedSystemMessage = BaseSystemDiscussionMessage & {
  systemMessageType: SystemDiscussionMessageType.CommonEdited;
  systemMessageData: {
    commonType: "space" | "common";
    commonId: string;
    userId: string;
  };
};

type CommonDeletedSystemMessage = BaseSystemDiscussionMessage & {
  systemMessageType: SystemDiscussionMessageType.CommonDeleted;
  systemMessageData: {
    commonType: "space";
    commonId: string;
    userId?: string;
  };
};

type CommonFeedItemCreatedSystemMessage = BaseSystemDiscussionMessage & {
  systemMessageType: SystemDiscussionMessageType.FeedItemCreated;
  systemMessageData: {
    feedItemId: string;
    feedItemType: FeedObjectTypes;
    feedItemDataId: string;
    commonId: string;
    userId: string;
  };
};

type CommonFeedItemDeletedSystemMessage = BaseSystemDiscussionMessage & {
  systemMessageType: SystemDiscussionMessageType.FeedItemDeleted;
  systemMessageData: {
    feedItemId: string;
    feedItemType: FeedObjectTypes;
    feedItemDataId: string;
    commonId: string;
    userId: string;
  };
};

type StreamCreatedInternalSystemMessage = BaseSystemDiscussionMessage & {
  systemMessageType: SystemDiscussionMessageType.StreamCreatedInternal;
  systemMessageData: {
    type: "proposal" | "discussion";
    userId: string;
  };
};

type BaseSystemDiscussionMessage = BaseDiscussionMessage & {
  ownerType: DiscussionMessageOwnerType.System;
};

type UserDiscussionMessage = BaseDiscussionMessage & {
  /**
   * The ID of the creator of the message
   */
  ownerId: string;
  ownerType: DiscussionMessageOwnerType.User;
};

type BaseDiscussionMessage = BaseEntity & {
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

  hasUncheckedItems: boolean;
};
