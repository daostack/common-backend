import {
  CommonError,
  UnauthorizedError,
  responseExecutor,
} from "../../../util";
import { Request, Response, NextFunction } from "express";
import { updateDiscussionMessageDataValidationScheme } from "../../../shared/schemas";
import { discussionDb, discussionMessageDb } from "../../db";
import { updateDiscussionMessageService } from "../../services";
import { DiscussionMessageOwnerType } from "../../../shared/interfaces";
import { isCommonMember } from "../../../commons/business";

export const successMessage = "Discussion Message updated successfully";

export const updateDiscussionMessage = async (
  req: Request,
  res: Response,
  next: NextFunction
) =>
  await responseExecutor(
    async () => {
      if (!req.user) throw new UnauthorizedError();

      const validatedPayload =
        await updateDiscussionMessageDataValidationScheme.validate(req.body);

      const discussionMessage = await discussionMessageDb.getDiscussionMessage(
        validatedPayload.discussionMessageId,
        true
      );

      if (discussionMessage.ownerType === DiscussionMessageOwnerType.System)
        throw new CommonError("Can't update system message");

      if (discussionMessage.ownerId !== req.user.uid) {
        const discussion = await discussionDb.getDiscussion(
          discussionMessage.discussionId,
          true
        );
        await isCommonMember(discussion.commonId, req.user.uid, true);
        if (
          !isChecklistOnlyChange(discussionMessage.text, validatedPayload.text)
        ) {
          throw new CommonError("Can't update other user's message");
        }
      }

      const { discussionId, commonId } = discussionMessage;

      return await updateDiscussionMessageService(
        validatedPayload,
        discussionId,
        commonId,
        req.user.uid
      );
    },
    {
      req,
      res,
      next,
      successMessage,
    }
  );

function isChecklistOnlyChange(oldMessageStr: string, newMessageStr: string) {
  let oldMessage: Record<string, unknown>;
  let newMessage: Record<string, unknown>;
  try {
    oldMessage = JSON.parse(oldMessageStr);
    newMessage = JSON.parse(newMessageStr);
  } catch (error) {
    return false;
  }

  return deepEqualWithoutChecked(oldMessage, newMessage);
}

function deepEqualWithoutChecked(obj1: any, obj2: any) {
  // Check if both are objects
  if (
    typeof obj1 === "object" &&
    obj1 !== null &&
    typeof obj2 === "object" &&
    obj2 !== null
  ) {
    // Check if the number of properties is the same
    const keys1 = Object.keys(obj1);
    const keys2 = Object.keys(obj2);

    if (keys1.length !== keys2.length) {
      return false;
    }

    // Compare properties
    for (const key of keys1) {
      // If the object has type 'checkbox-item', ignore the 'checked' property
      if (obj1.type === "checkbox-item" && key === "checked") {
        continue;
      }

      // If the property is an object, do a deep comparison
      if (typeof obj1[key] === "object" && typeof obj2[key] === "object") {
        if (!deepEqualWithoutChecked(obj1[key], obj2[key])) {
          return false;
        }
      } else {
        // If the property is a value, just compare the values
        if (obj1[key] !== obj2[key]) {
          return false;
        }
      }
    }
    return true;
  } else {
    // If they are not both objects, just compare values (it will handle the case of nulls)
    return obj1 === obj2;
  }
}
