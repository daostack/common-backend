import { UpdateData } from "firebase-admin/firestore";
import { BaseEntity } from "../BaseEntity";
import { SoftDeleteEntity } from "../SoftDeleteEntity";
import { DiscussionMessageOwnerType } from "../discussions";

export enum FeedObjectTypes {
  Proposal = "Proposal",
  Discussion = "Discussion",
  Project = "Project",
  PayIn = "PayIn",
  ProjectCreation = "ProjectCreation",
  JoinCommon = "JoinCommon",
  JoinProjectInCommon = "JoinProjectInCommon",
}

export interface CommonFeedObject extends BaseEntity, SoftDeleteEntity {
  userId: string;
  data: Record<string, unknown> & {
    type: FeedObjectTypes;
    id: string;
    discussionId: string | null;
    lastMessage?: {
      userName: string;
      content: string;
      messageId: string;
    } & (
      | {
          ownerType: DiscussionMessageOwnerType.User;
          ownerId: string;
        }
      | {
          ownerType: DiscussionMessageOwnerType.System;
          // The user who took the action
          ownerId?: string;
        }
    );
    hasFiles?: boolean;
    hasImages?: boolean;
  };
  circleVisibility: string[];
}

export type CommonFeedObjectUpdate = UpdateData<CommonFeedObject>;
