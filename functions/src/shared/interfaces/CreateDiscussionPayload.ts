import { DISCUSSION_PREDEFINED_TYPES } from "../enums";
import { Link } from "../schemas";

export interface CreateDiscussionPayload {
    title: string,

    message: string,

    ownerId: string,

    commonId: string,

    files: Link[],

    images: Link[],

    circleVisibility: string[],

    predefinedType?: DISCUSSION_PREDEFINED_TYPES,
}
