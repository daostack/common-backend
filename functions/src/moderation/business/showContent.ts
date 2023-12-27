import { Timestamp } from "firebase-admin/firestore";

import { updateEntity } from "./updateEntity";
import { ItemType, ShowContentPayload } from "../../shared/types";
import { Moderation } from "../../shared/interfaces";
import {
  MODERATION_FLAGS,
  MODERATION_TYPES,
  ACTIONS,
} from "../../shared/enums";
import { showContentDataValidationScheme } from "../../shared/schemas";
import { db } from "../../settings";
import { hasPermission } from "../../users/business";
import { CommonMembersSubcollectionDb } from "../../commons/db/commonMembers";
import { governanceDb } from "../../governance/db";
import { getItemCommonId } from "../util/items";

import { discussionMessageDb, discussionDb } from "../../discussion/db";
import { proposalsDb } from "../../proposals/db/proposals";

const checkIfAlreadyVisibile = async (
  itemId: string,
  itemType: MODERATION_TYPES
) => {
  if (itemType === MODERATION_TYPES.discussionMessage) {
    const discussionMessage = await discussionMessageDb.getDiscussionMessage(
      itemId,
      true
    );
    if (discussionMessage?.moderation?.flag === MODERATION_FLAGS.visible)
      throw "Cannot hide already visible";
  }
  if (itemType === MODERATION_TYPES.discussion) {
    const discussion = await discussionDb.getDiscussion(itemId, true);
    if (discussion?.moderation?.flag === MODERATION_FLAGS.visible)
      throw "Cannot hide already visible";
  }
  if (itemType === MODERATION_TYPES.proposals) {
    const proposal = await proposalsDb.get(itemId, true);
    if (proposal?.moderation?.flag === MODERATION_FLAGS.visible)
      throw "Cannot hide already visible";
  }
};

export const showContent = async (
  showContentPayload: ShowContentPayload,
  userId: string
) => {
  const validatedShowContentPayload =
    await showContentDataValidationScheme.validate(showContentPayload);

  const { itemId, type } = validatedShowContentPayload;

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

  await checkIfAlreadyVisibile(itemId, type);

  const item = (await db.collection(type).doc(itemId).get()).data();

  const updatedItem = {
    ...item,
    moderation: {
      ...item?.moderation,
      flag: MODERATION_FLAGS.visible,
      updatedAt: Timestamp.now(),
      moderator: userId,
    } as Moderation,
  };

  return await updateEntity(itemId, updatedItem as ItemType, type);
};
