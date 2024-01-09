import { Discussion } from "../../../shared/interfaces";
import { countDiscussions } from "./countDiscussions";

export async function onDiscussionDeleted(discussion: Discussion) {
  // TODO: Linked streams. Should the count be increased/decreased when linked?
  await countDiscussions(discussion.commonId, -1);
}
