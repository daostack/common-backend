import { Request, Response, NextFunction } from "express";

import { responseExecutor } from "../../../util";
import {
  ArgumentError,
  CommonError,
  UnauthorizedError,
} from "../../../util/errors";
import { governanceDb } from "../../../governance/db";
import { CommonMembersSubcollectionDb } from "../../../commons/db/commonMembers";
import { hasPermission } from "../../../users/business";
import { assignCircleToMemberAction, createCircleAction } from "../../business";
import { db } from "../../../settings";
import { createProjectAction } from "../../business/proposals/createProjectAction";
import {
  circleInvitationActionArgs,
  inviteToCircleAction,
} from "../../business/proposals/inviteToCircleAction";
import {
  commonInvitationActionArgs,
  inviteToCommonAction,
} from "../../business/proposals/inviteToCommonAction";
import { removeCircleFromMemberAction } from "../../business/proposals/removeCircleFromMemberAction";
import { addCommonMember, isCommonMember } from "../../../commons/business";
import { commonsDb } from "../../../commons/db/common";
import {
  pinOrUnpinFeedItem,
  assignCircleActionArgs,
  createCircleArgs,
  createProjectActionArgs,
  removeCircleActionArgs,
  deleteCommonActionArgs,
} from "../../../shared/schemas";
import { pinOrUnpinFeedItemAction } from "../../../commons/business/pinOrUnpinFeedItemAction";
import { USER_ROLES, ACTIONS, PROPOSALS } from "../../../shared/enums";
import { deleteCommonAction } from "../../business/proposals/deleteCommonAction";

export const action = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    await responseExecutor(
      async () => {
        if (!req.user) throw new UnauthorizedError();
        const { args } = req.body;
        const type = req.body.type as ACTIONS | undefined;
        if (!type || !Object.values(ACTIONS).includes(type))
          throw new ArgumentError("Unknown action type", req.body);

        let isAllowed = false;
        if (req.user?.roles?.includes(USER_ROLES.ADMIN)) {
          isAllowed = true;
        }

        const commonMember = await CommonMembersSubcollectionDb.get(
          { userId: req.user.uid, commonId: args?.commonId },
          true
        );
        const governance = await governanceDb.get(
          { commonId: args.commonId },
          true
        );

        if (type === ACTIONS.ASSIGN_CIRCLE) {
          const validatedPayload = await assignCircleActionArgs.validate(args);
          if (
            !hasPermission({
              commonMember,
              circles: governance.circles,
              proposal: PROPOSALS.ASSIGN_CIRCLE,
              circleId: args.circleId,
            })
          ) {
            throw new CommonError("User not allowed", {
              type,
              commonId: validatedPayload.commonId,
            });
          }
          return await db.runTransaction(async (transaction) => {
            const isMember = await isCommonMember(
              validatedPayload.commonId,
              validatedPayload.userId
            );
            if (isMember) {
              await assignCircleToMemberAction(validatedPayload, transaction);
            } else {
              const [common, governance] = await Promise.all([
                commonsDb.get(validatedPayload.commonId, true),
                governanceDb.get({ commonId: validatedPayload.commonId }, true),
              ]);
              await addCommonMember(
                common,
                governance,
                validatedPayload.userId,
                [validatedPayload.circleId],
                true
              );
            }
          });
        }

        if (!isAllowed) {
          isAllowed = Boolean(
            hasPermission({
              commonMember,
              circles: governance.circles,
              action: type,
            })
          );
        }

        if (!isAllowed)
          throw new CommonError("User not allowed", {
            type,
            commonId: args.commonId,
          });

        if (type === ACTIONS.CREATE_CIRCLE) {
          const validatedPayload = await createCircleArgs.validate({
            ...args,
            proposerId: req.user.uid,
          });
          return await db.runTransaction(async (transaction) => {
            return await createCircleAction(validatedPayload, transaction);
          });
        }

        if (type === ACTIONS.DELETE_COMMON) {
          const validatedPayload = await deleteCommonActionArgs.validate({
            ...args,
            proposerId: req.user.uid,
          });
          return await deleteCommonAction(validatedPayload);
        }

        if (type === ACTIONS.LEAVE_CIRCLE) {
          const validatedPayload = await removeCircleActionArgs.validate({
            ...args,
            userId: req.user.uid,
          });
          return await db.runTransaction(async (transaction) => {
            return await removeCircleFromMemberAction(
              validatedPayload,
              transaction
            );
          });
        }

        if (type === ACTIONS.CREATE_PROJECT) {
          const validatedPayload = await createProjectActionArgs.validate({
            ...args,
            userId: req.user.uid,
          });
          return await createProjectAction(validatedPayload);
        }

        if (type === ACTIONS.INVITE_TO_CIRCLE) {
          const validatedPayload = await circleInvitationActionArgs.validate({
            ...args,
            inviterId: req.user.uid,
          });
          return await inviteToCircleAction(validatedPayload);
        }

        if (type === ACTIONS.INVITE_TO_COMMON) {
          const validatedPayload = await commonInvitationActionArgs.validate({
            ...args,
            inviterId: req.user.uid,
          });
          return await inviteToCommonAction(validatedPayload);
        }

        if (type === ACTIONS.PIN_OR_UNPIN_FEED_ITEMS) {
          const validatedPayload = await pinOrUnpinFeedItem.validate({
            ...args,
            userId: req.user.uid,
          });
          return await pinOrUnpinFeedItemAction(validatedPayload);
        }

        throw new ArgumentError("Unimplemented type was used", req.body);
      },
      {
        req,
        res,
        next,
        successMessage: `${req.body.type
          .toString()
          .replace(/_/g, " ")
          .toLowerCase()} action successfully executed`,
      }
    );
  } catch (e) {
    logger.debug(
      "An error occurred before calling the response executor of the action",
      {
        error: e,
      }
    );

    return next(e);
  }
};
