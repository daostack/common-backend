import { responseExecutor } from "../../../util";
import { Request, Response, NextFunction } from "express";
import { discussionDb, discussionMessageDb } from "../../db";
import {
  ArgumentError,
  CommonError,
  UnauthorizedError,
} from "../../../util/errors";
import { deleteDiscussionMessageService } from "../../services";
import { DiscussionMessageOwnerType } from "../../../shared/interfaces";
import { CommonMembersSubcollectionDb } from "../../../commons/db/commonMembers";
import { governanceDb } from "../../../governance/db";
import { hasPermission } from "../../../users/business";
import { ACTIONS } from "../../../shared/enums";

export const successMessage = "Discussion Message deleted successfully";

export const deleteDiscussionMessage = async (
  req: Request,
  res: Response,
  next: NextFunction
) =>
  await responseExecutor(
    async () => {
      if (!req.user) throw new UnauthorizedError();
      if (!req.body.id) throw new ArgumentError("id");

      const discussionMessage = await discussionMessageDb.getDiscussionMessage(
        req.body.id,
        true
      );

      if (discussionMessage.ownerType === DiscussionMessageOwnerType.System)
        throw new CommonError("Can't delete system message");

      if (discussionMessage.ownerId !== req.user.uid) {
        const discussion = await discussionDb.getDiscussion(
          discussionMessage.discussionId,
          true
        );
        const [commonMember, { circles }] = await Promise.all([
          CommonMembersSubcollectionDb.get(
            { userId: req.user.uid, commonId: discussion.commonId },
            true
          ),
          governanceDb.get({ commonId: discussion.commonId }, true),
        ]);

        const isAllowedToDeleteMessage = hasPermission(
          { commonMember, circles, action: ACTIONS.DELETE_MESSAGE },
          false
        );

        if (!isAllowedToDeleteMessage) {
          throw new CommonError(
            "Can't delete message that is not yours",
            req.body.id
          );
        }
      }
      return await deleteDiscussionMessageService({
        discussionId: discussionMessage.discussionId,
        messageId: req.body.id,
      });
    },
    {
      req,
      res,
      next,
      successMessage,
    }
  );
