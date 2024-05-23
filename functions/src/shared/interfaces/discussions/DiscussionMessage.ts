import { Timestamp } from "firebase-admin/firestore";
import { Link } from "../../schemas";
import { BaseEntity } from "../BaseEntity";

import { Moderation } from "../Moderation";
import { DiscussionMessageTag } from "./DiscussionMessageTag";
import { FeedObjectTypes } from "../commons";

export type DiscussionMessage =
  | UserDiscussionMessage
  | SystemDiscussionMessage
  | BotDiscussionMessage;

export enum SystemDiscussionMessageType {
  CommonMemberAdded = "common-member-added",
  CommonEdited = "common-edited",
  CommonDeleted = "common-deleted",
  CommonCreated = "common-created",
  FeedItemCreated = "feed-item-created",
  FeedItemDeleted = "feed-item-deleted",
  StreamCreatedInternal = "stream-created-internal",
  StreamMovedInternal = "stream-moved-internal",
  StreamMovedSource = "stream-moved-source",
  StreamMovedTarget = "stream-moved-target",
  StreamLinkedTarget = "stream-linked-target",
  StreamLinkedInternal = "stream-linked-internal",
}

export enum DiscussionMessageOwnerType {
  User = "user",
  System = "system",
  Bot = "bot",
}

type SystemDiscussionMessage =
  | CommonCreatedSystemMessage
  | CommonMemberAddedSystemMessage
  | CommonEditedSystemMessage
  | CommonFeedItemCreatedSystemMessage
  | CommonFeedItemDeletedSystemMessage
  | StreamCreatedInternalSystemMessage
  | StreamMovedSourceSystemMessage
  | StreamMovedTargetSystemMessage
  | StreamLinkedTargetSystemMessage
  | StreamLinkedInternalSystemMessage
  | StreamMovedInternalSystemMessage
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

type StreamMovedInternalSystemMessage = BaseSystemDiscussionMessage & {
  systemMessageType: SystemDiscussionMessageType.StreamMovedInternal;
  systemMessageData: {
    type: "proposal" | "discussion";
    sourceCommonId: string;
    targetCommonId: string;
    sourceFeedObjectId: string;
    targetFeedObjectId: string;
    userId: string | undefined;
  };
};

type StreamMovedSourceSystemMessage = BaseSystemDiscussionMessage & {
  systemMessageType: SystemDiscussionMessageType.StreamMovedSource;
  systemMessageData: {
    type: "proposal" | "discussion";
    sourceCommonId: string;
    targetCommonId: string;
    sourceFeedObjectId: string;
    targetFeedObjectId: string;
    feedItemDataId: string;
    userId: string | undefined;
  };
};

type StreamMovedTargetSystemMessage = BaseSystemDiscussionMessage & {
  systemMessageType: SystemDiscussionMessageType.StreamMovedTarget;
  systemMessageData: {
    type: "proposal" | "discussion";
    sourceCommonId: string;
    targetCommonId: string;
    feedItemDataId: string;
    sourceFeedObjectId: string;
    targetFeedObjectId: string;
    userId: string | undefined;
  };
};

type StreamLinkedTargetSystemMessage = BaseSystemDiscussionMessage & {
  systemMessageType: SystemDiscussionMessageType.StreamLinkedTarget;
  systemMessageData: {
    type: "proposal" | "discussion";
    sourceCommonId: string;
    targetCommonId: string;
    feedItemDataId: string;
    sourceFeedObjectId: string;
    targetFeedObjectId: string;
    userId: string;
  };
};

type StreamLinkedInternalSystemMessage = BaseSystemDiscussionMessage & {
  systemMessageType: SystemDiscussionMessageType.StreamLinkedInternal;
  systemMessageData: {
    type: "proposal" | "discussion";
    sourceCommonId: string;
    targetCommonId: string;
    sourceFeedObjectId: string;
    targetFeedObjectId: string;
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

type BotDiscussionMessage = BaseDiscussionMessage & {
  ownerId: string;
  ownerType: DiscussionMessageOwnerType.Bot;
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

  linkPreviews?: Array<{
    hidden?: boolean;
    title?: string;
    description?: string;
    image?: {
      height?: number;
      type?: string;
      url: string;
      width?: number;
      alt?: string;
    };
    url: string;
  }>;

  /**
   * Collection of user names that are tagged in this message
   */
  tags?: DiscussionMessageTag[];

  editedAt?: Timestamp;

  mentions: string[];

  hasUncheckedItems: boolean;

  reactionCounts?: Record<string, number>;
};
