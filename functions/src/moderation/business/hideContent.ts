import { Timestamp } from "firebase-admin/firestore";

import { updateEntity } from "./updateEntity";
import {
  MODERATION_FLAGS,
  ACTIONS,
  MODERATION_TYPES,
} from "../../shared/enums";
import { HideContentPayload } from "../../shared/types";
import { hideContentDataValidationScheme } from "../../shared/schemas";
import { db } from "../../settings";
import { CommonMembersSubcollectionDb } from "../../commons/db/commonMembers";
import { hasPermission } from "../../users/business";
import { governanceDb } from "../../governance/db";
import { getItemCommonId } from "../util/items";

import { discussionDb, discussionMessageDb } from "../../discussion/db";
import { proposalsDb } from "../../proposals/db/proposals";

const checkIfAlreadyHidden = async (
  itemId: string,
  itemType: MODERATION_TYPES
) => {
  if (itemType === MODERATION_TYPES.discussionMessage) {
    const discussionMessage = await discussionMessageDb.getDiscussionMessage(
      itemId,
      true
    );
    if (discussionMessage?.moderation?.flag === MODERATION_FLAGS.hidden)
      throw "Cannot hide already hidden";
  }
  if (itemType === MODERATION_TYPES.discussion) {
    const discussion = await discussionDb.getDiscussion(itemId, true);
    if (discussion?.moderation?.flag === MODERATION_FLAGS.hidden)
      throw "Cannot hide already hidden";
  }
  if (itemType === MODERATION_TYPES.proposals) {
    const proposal = await proposalsDb.get(itemId, true);
    if (proposal?.moderation?.flag === MODERATION_FLAGS.hidden)
      throw "Cannot hide already hidden";
  }
};

export const hideContent = async (
  hideContentPayload: HideContentPayload,
  userId: string
) => {
  const { itemId, type } = await hideContentDataValidationScheme.validate(
    hideContentPayload
  );

  const commonId = await getItemCommonId(itemId, type);

  const commonMember = await CommonMembersSubcollectionDb.get(
    { commonId, userId },
    true
  );

  const governance = await governanceDb.get({ commonId }, true);

  if (type === MODERATION_TYPES.discussion)
    hasPermission(
      {
        commonMember,
        circles: governance.circles,
        action: ACTIONS.HIDE_OR_UNHIDE_DISCUSSION,
      },
      true
    );
  if (type === MODERATION_TYPES.discussionMessage)
    hasPermission(
      {
        commonMember,
        circles: governance.circles,
        action: ACTIONS.HIDE_OR_UNHIDE_MESSAGE,
      },
      true
    );
  if (type === MODERATION_TYPES.proposals)
    hasPermission(
      {
        commonMember,
        circles: governance.circles,
        action: ACTIONS.HIDE_OR_UNHIDE_PROPOSAL,
      },
      true
    );

  await checkIfAlreadyHidden(itemId, type);

  const item = (await db.collection(type).doc(itemId).get()).data();
  const updatedAt = Timestamp.now();

  const updatedItem = {
    ...item,
    moderation: {
      flag: MODERATION_FLAGS.hidden,
      reasons: item?.moderation?.reasons || [],
      moderatorNote: item?.moderation?.moderatorNote || "",
      updatedAt,
      reporter: userId,
      moderator: [userId],
    },
  };

  return await updateEntity(itemId, updatedItem, type);
};
