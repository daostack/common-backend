import { authenticate, commonRouter } from "../util";

import {
  createDiscussion,
  createDiscussionMessage,
  updateDiscussionMessage,
  deleteDiscussionMessage,
  updateVisibility,
  deleteDiscussionController,
} from "./controllers";
import { editDiscussionController } from "./controllers/discussion/edit";

const discussions = commonRouter();

// Authenticated routes
discussions.use(authenticate);

discussions.post("/create", createDiscussion);

discussions.patch("/edit", editDiscussionController);

discussions.delete("/delete/:discussionId", deleteDiscussionController);

discussions.patch("/visibility", updateVisibility);

discussions.post("/message", createDiscussionMessage);

discussions.patch("/message", updateDiscussionMessage);

discussions.delete("/message", deleteDiscussionMessage);

export const discussionAppConfig = {
  router: discussions,
};
