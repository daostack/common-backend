import { getDiscussion, unsafe_getDiscussion } from "./getDiscussion";
import { getDiscussions } from "./getDiscussions";
import { updateDiscussion } from "./updateDiscussion";
import { deleteDiscussion } from "./deleteDiscussion";
import { addDiscussion } from "./addDiscussion";

export const discussionDb = {
  unsafe_getDiscussion,
  getDiscussion,
  getDiscussions,
  updateDiscussion,
  deleteDiscussion,
  addDiscussion,
};
