import {
  DbOperationConfig,
  DbOperationType,
  UnauthorizedError,
  responseExecutor,
  runManagerTransaction,
} from "../../../util";
import { NextFunction, Request, Response } from "express";
import { discussionDb } from "../../db";
import { deleteDiscussion } from "../../business/discussion/deleteDiscussion";
import { governanceDb } from "../../../governance/db";
import { CommonMembersSubcollectionDb } from "../../../commons/db/commonMembers";

export const deleteDiscussionController = async (
  req: Request,
  res: Response,
  next: NextFunction
) =>
  await responseExecutor(
    async () => {
      if (!req.user) throw new UnauthorizedError();
      const userId = req.user.uid;

      const discussion = await discussionDb.getDiscussion(
        req.params.discussionId,
        true
      );
      const [governance, commonMember] = await Promise.all([
        governanceDb.get({ commonId: discussion.commonId }, true),
        CommonMembersSubcollectionDb.get(
          { commonId: discussion.commonId, userId },
          true
        ),
      ]);

      await runManagerTransaction(async (manager) => {
        const dbConfig: DbOperationConfig = {
          manager,
          type: DbOperationType.TransactionManager,
        };
        await deleteDiscussion(discussion, governance, commonMember, dbConfig);
      });
    },
    {
      req,
      res,
      next,
      successMessage: `Deleted discussion`,
    }
  );
