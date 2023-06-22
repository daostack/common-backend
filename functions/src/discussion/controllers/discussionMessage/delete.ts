import { responseExecutor } from "../../../util";
import { Request, Response, NextFunction } from "express";
import { discussionMessageDb } from "../../db";
import { ArgumentError, CommonError } from "../../../util/errors";
import { deleteDiscussionMessageService } from "../../services";
import { DiscussionMessageOwnerType } from "../../../shared/interfaces";

export const successMessage = "Discussion Message deleted successfully";

export const deleteDiscussionMessage = async (
  req: Request,
  res: Response,
  next: NextFunction
) =>
  await responseExecutor(
    async () => {
      if (!req.body.id) throw new ArgumentError("id");

      const discussionMessage = await discussionMessageDb.getDiscussionMessage(
        req.body.id,
        true
      );

      if (discussionMessage.ownerType === DiscussionMessageOwnerType.System)
        throw new CommonError("Can't delete system message");
      if (discussionMessage.ownerId !== req.user.uid)
        throw new CommonError(
          "Can't delete message that is not yours",
          req.body.id
        );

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
