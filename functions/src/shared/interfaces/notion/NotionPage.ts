import { Timestamp } from "firebase-admin/firestore";
import { BaseEntity } from "../BaseEntity";

export interface NotionPage extends BaseEntity {
  lastEditedTime: Timestamp;
  createdTime: Timestamp;
  archived: boolean;
  title: string;
  description: string;
  parent: {
    type: string;
    databaseId?: string;
    pageId?: string;
    workspace?: boolean;
    blockId?: string;
  };
  link?: {
    type: string;
    discussionId?: string;
  };
  url: string;
  userId: string;
}
