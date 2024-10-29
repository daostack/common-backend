import { Timestamp } from "firebase-admin/firestore";
import dayjs from "dayjs";
import { proposalsDb } from "../../db/proposals";
import { EVENT_TYPES, PROPOSALS } from "../../../shared/enums";
import { SurveyArgs } from "../../../shared/schemas";
import {
  createEvent,
  DbOperationConfig,
  DbOperationType,
  runManagerTransaction,
} from "../../../util/db";
import { governanceDb } from "../../../governance/db";
import { ProposalResolutionType, Survey } from "../../../shared/interfaces";
import { CommonError } from "../../../util/errors";
import { createCommonFeedObject } from "../../../commons/business/createCommonFeedObject";

export const createSurvey = async (payload: SurveyArgs) => {
  const {
    commonId,
    proposerId,
    title,
    description,
    images,
    files,
    links,
    circleVisibility,
  } = payload;

  const governance = await governanceDb.get({ commonId }, true);

  if (governance?.proposals?.SURVEY) {
    const {
      proposals: {
        SURVEY: { global, local, limitations },
      },
    } = governance;
    const survey = await runManagerTransaction(async (manager) => {
      const dbConfig: DbOperationConfig = {
        manager,
        type: DbOperationType.TransactionManager,
      };
      return (await proposalsDb.add(
        {
          id: payload.id,
          discussionId: payload.discussionId,
          data: {
            votingExpiresOn: global.discussionDuration
              ? null
              : Timestamp.fromDate(
                  dayjs().add(global.votingDuration, "h").toDate()
                ),
            discussionExpiresOn: global.discussionDuration
              ? Timestamp.fromDate(
                  dayjs().add(global.discussionDuration, "h").toDate()
                )
              : null,
            args: {
              commonId,
              proposerId,
              title,
              description,
              images,
              files,
              links,
              circleVisibilityByCommon: {
                [commonId]: circleVisibility,
              },
            },
          },
          local,
          limitations,
          global,
          type: PROPOSALS.SURVEY,
          resolutionType: ProposalResolutionType.WAIT_FOR_EXPIRATION,
        },
        dbConfig
      )) as Survey;
    });

    await createEvent({
      userId: proposerId,
      objectId: survey.id,
      type: EVENT_TYPES.SURVEY_CREATED,
    });

    await createCommonFeedObject({
      type: EVENT_TYPES.SURVEY_CREATED,
      objectId: survey.id,
    });
    return survey;
  } else {
    throw new CommonError("Governance definition not found", { payload });
  }
};
