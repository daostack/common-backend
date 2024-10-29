import { DISCUSSION_PREDEFINED_TYPES } from "../enums";
import { File, Link } from "../schemas";
import { Discussion } from "./discussions";

export interface CreateDiscussionPayload {
  id?: string;

  title: string;

  message: string;

  ownerId: string;

  commonId: string;

  files: File[];

  images: Link[];

  circleVisibility: string[];

  predefinedType?: DISCUSSION_PREDEFINED_TYPES;

  notion?: NonNullable<Discussion["notionByCommon"]>[string];
}
