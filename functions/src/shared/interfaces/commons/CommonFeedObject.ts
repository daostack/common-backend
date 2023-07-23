import { RecursivePartial } from "../../utils";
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
  commonId: string;
  data: Record<string, unknown> & {
    type: FeedObjectTypes;
    id: string;
    discussionId: string | null;
    lastMessage?: {
      userName: string;
      content: string;
      ownerType: DiscussionMessageOwnerType;
    };
    hasFiles?: boolean;
    hasImages?: boolean;
  };
  circleVisibility: string[];
}

export type CommonFeedObjectUpdate = RecursivePartial<CommonFeedObject>;
