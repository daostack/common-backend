import { DISCUSSION_PREDEFINED_TYPES } from "../enums";
import { File, Link } from "../schemas";

export interface CreateDiscussionPayload {
  title: string;

  message: string;

  ownerId: string;

  commonId: string;

  files: File[];

  images: Link[];

  circleVisibility: string[];

  predefinedType?: DISCUSSION_PREDEFINED_TYPES;
}
