import { UpdateData } from "firebase-admin/firestore";
import { BaseEntity } from "../BaseEntity";
import { SoftDeleteEntity } from "../SoftDeleteEntity";
import { DiscussionMessageOwnerType } from "../discussions";
import { CURRENCIES } from "../../enums";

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
  data: BaseFeedObjectData &
    (
      | {
          type: FeedObjectTypes;
        }
      | {
          type: FeedObjectTypes.PayIn;
          paymentType: string;
          price: {
            amount: number;
            currency: NonNullable<CURRENCIES>;
          };
        }
    );
  circleVisibility: string[];
}

type BaseFeedObjectData = {
  id: string;
  discussionId: string | null;
  lastMessage?: {
    userName: string;
    content: string;
    messageId: string;
  } & (
    | {
        ownerType:
          | DiscussionMessageOwnerType.User
          | DiscussionMessageOwnerType.Bot;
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

export type CommonFeedObjectUpdate = UpdateData<CommonFeedObject>;
