import { responseExecutor } from "../../util/responseExecutor";
import { usersService } from "../services";
import { userDb } from "../db";
import { NextFunction, Request, Response } from "express";
import { isEmpty } from "lodash";
import {
  checkLeaveCommonErrors,
  LEAVE_COMMON_ERRORS,
} from "../../commons/business/checkLeaveCommonErrors";
import { db } from "../../settings";
import { SUBCOLLECTIONS } from "../../shared/enums";
import { CommonError, UnauthorizedError } from "../../util/errors";

export const markAsDeleted = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  await responseExecutor(
    async () => {
      if (!req.user) throw new UnauthorizedError();
      const user = await userDb.get(req.user.uid, true);

      const commonsUserMemberAt = (
        await db
          .collectionGroup(SUBCOLLECTIONS.Members)
          .where("userId", "==", user.uid)
          .get()
      ).docs.map((ref) => ref.ref.path.split("/")[1]);

      const errorsByCommonId: Record<string, LEAVE_COMMON_ERRORS[]> = {};

      await Promise.all(
        commonsUserMemberAt.map(async (commonId) => {
          const leaveCommonErrors = await checkLeaveCommonErrors(
            commonId,
            user.uid
          );

          if (leaveCommonErrors.length)
            errorsByCommonId[commonId] = [...leaveCommonErrors];
        })
      );

      if (!isEmpty(errorsByCommonId))
        throw new CommonError("Could not delete user", { errorsByCommonId });

      return await usersService.markAsDeleted(user);
    },
    {
      req,
      res,
      next,
      successMessage: "The user successfully saved!",
    }
  );
};
