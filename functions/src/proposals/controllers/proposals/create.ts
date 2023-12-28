import { array, string } from "yup";
import { PROPOSALS } from "../../../shared/enums";
import { Request, Response, NextFunction } from "express";

import { responseExecutor } from "../../../util";
import {
  ArgumentError,
  CommonError,
  UnauthorizedError,
} from "../../../util/errors";

import {
  memberAdmittanceArgs,
  fundsAllocationArgs,
  assignCircleArgs,
  removeCircleArgs,
  surveyArgs,
  createCircleArgs,
  deleteCommonArgs,
} from "../../../shared/schemas";

import { createFundsAllocation } from "../../services/proposals/createFundsAllocation";
import { createMemberAdmittance } from "../../services/proposals/createMemberAdmittance";
import { createAssignCircle } from "../../services/proposals/createAssignCircle";
import { createRemoveCircle } from "../../services/proposals/createRemoveCircle";
import { createSurvey } from "../../services/proposals/createSurvey";
import { deleteCommon } from "../../services/proposals/deleteCommon";
import { createCircleAction } from "../../services/proposals/createCircle";

import { CommonMembersSubcollectionDb } from "../../../commons/db/commonMembers";
import { hasPermission } from "../../../users/business";
import { governanceDb } from "../../../governance/db";
import { getProposalTypeWeights } from "../../business/proposals/getProposalTypeWeights";
import { fixProposalCircleVisibility } from "../../business/proposals/fixCircleVisibility";

const circleVisibilitySchema = array().of(string().required()).default([]);

export const create = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  await responseExecutor(
    async () => {
      if (!req.user) throw new UnauthorizedError();
      const { args } = req.body;
      const type = req.body.type as PROPOSALS | undefined;
      if (!type || !Object.values(PROPOSALS).includes(type))
        throw new ArgumentError("Unknown type", req.body);

      const governance = await governanceDb.get(
        { commonId: args.commonId },
        true
      );

      let circleVisibility = await circleVisibilitySchema.validate(
        args.circleVisibility
      );
      const proposalWeights = await getProposalTypeWeights(type, {
        commonId: args.commonId,
        circleId: args.circleId,
      });
      if (circleVisibility.length > 0) {
        circleVisibility = fixProposalCircleVisibility({
          circleVisibility,
          weights: proposalWeights,
          governance,
        });
      }

      if (type === PROPOSALS.MEMBER_ADMITTANCE) {
        const validatedPayload = await memberAdmittanceArgs.validate({
          ...args,
          circleVisibility,
          proposerId: req.user.uid,
        });
        return createMemberAdmittance(validatedPayload);
      }

      const commonMember = await CommonMembersSubcollectionDb.get(
        { userId: req.user.uid, commonId: args.commonId },
        true
      );

      if (type === PROPOSALS.ASSIGN_CIRCLE) {
        const validatedPayload = await assignCircleArgs.validate({
          ...args,
          circleVisibility,
          proposerId: req.user.uid,
        });
        if (
          !hasPermission({
            commonMember,
            circles: governance.circles,
            proposal: type,
            circleId: validatedPayload.circleId,
          })
        ) {
          throw new CommonError("User not allowed", {
            type,
            commonId: args.commonId,
          });
        }
        return createAssignCircle(validatedPayload);
      }

      if (type === PROPOSALS.REMOVE_CIRCLE) {
        const validatedPayload = await removeCircleArgs.validate({
          ...args,
          circleVisibility,
          proposerId: req.user.uid,
        });

        if (
          !hasPermission({
            commonMember,
            circles: governance.circles,
            proposal: type,
            circleId: validatedPayload.circleId,
          })
        ) {
          throw new CommonError("User not allowed", {
            type,
            commonId: args.commonId,
          });
        }
        return createRemoveCircle(validatedPayload);
      }

      if (
        !hasPermission({
          commonMember,
          circles: governance.circles,
          proposal: type,
        })
      )
        throw new CommonError("User not allowed", {
          type,
          commonId: args.commonId,
        });

      if (type === PROPOSALS.FUNDS_ALLOCATION) {
        const validatedPayload = await fundsAllocationArgs.validate({
          ...args,
          circleVisibility,
          proposerId: req.user.uid,
        });
        return createFundsAllocation(validatedPayload);
      }

      if (type === PROPOSALS.DELETE_COMMON) {
        const validatedPayload = await deleteCommonArgs.validate({
          ...args,
          circleVisibility,
          proposerId: req.user.uid,
        });
        return deleteCommon(validatedPayload);
      }

      if (type === PROPOSALS.CREATE_CIRCLE) {
        const validatedPayload = await createCircleArgs.validate({
          ...args,
          circleVisibility,
          proposerId: req.user.uid,
        });
        return createCircleAction(validatedPayload);
      }

      if (type === PROPOSALS.SURVEY) {
        const validatedPayload = await surveyArgs.validate({
          ...args,
          circleVisibility,
          proposerId: req.user.uid,
        });
        return createSurvey(validatedPayload);
      }

      throw new ArgumentError("Unimplemented type was used", req.body);
    },
    {
      req,
      res,
      next,
      successMessage: `${req.body.type} proposal successfully created`,
    }
  );
};
