import { Discussion } from "../../../shared/interfaces/discussions/Discussion";
import { countDiscussions } from "./countDiscussions";

export async function onDiscussionDeleted(discussion: Discussion) {
  await countDiscussions(discussion.commonId, - 1);
}
