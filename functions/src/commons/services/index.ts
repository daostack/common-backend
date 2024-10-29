import { create } from "./create";
import { update } from "./update";
import { deactivate } from "./deactivate";
import { immediateContribution } from "./immediateContribution";
import { leave } from "./leave";
import { createProject } from "./createProject";
import { createSubcommon } from "./createSubcommon";
import { setSupportersFlow } from "./setSupportersFlow";
import { markFeedObjectSeenForUser } from "./markFeedObjectSeenForUser";
import { acceptRules } from "./acceptRules";
import { getFeedItems } from "./getFeedItems";
import { getPinnedFeedItems } from "./getPinnedFeedItems";
import { markFeedObjectUnseenForUser } from "./markFeedObjectUnseenForUser";
import { follow } from "./follow";
import { unfollow } from "./unfollow";
import { mute } from "./mute";
import { linkStream } from "./linkStream";
import { unlinkStream } from "./unlinkStream";
import {
  setupNotionIntegration,
  setupAndValidateNotionIntegration,
} from "./setupNotionIntegration";
import { removeNotionIntegration } from "./removeNotionIntegration";
import { moveStream } from "./moveStream";
import { markCommonSeenForUser } from "./markCommonSeenForUser";
import { markCommonUnseenForUser } from "./markCommonUnseenForUser";

export const commonsServices = {
  create,
  update,
  deactivate,
  immediateContribution,
  leave,
  createProject,
  createSubcommon,
  setSupportersFlow,
  markFeedObjectSeenForUser,
  acceptRules,
  getFeedItems,
  getPinnedFeedItems,
  markFeedObjectUnseenForUser,
  follow,
  unfollow,
  mute,
  linkStream,
  unlinkStream,
  setupNotionIntegration,
  setupAndValidateNotionIntegration,
  removeNotionIntegration,
  moveStream,
  markCommonSeenForUser,
  markCommonUnseenForUser,
};
