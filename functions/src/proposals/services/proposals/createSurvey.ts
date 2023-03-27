import { Timestamp } from 'firebase-admin/firestore';
import dayjs from 'dayjs';
import { proposalsDb } from '../../db/proposals';
import { EVENT_TYPES } from '../../../shared/enums/EVENT_TYPES';
import { SurveyArgs } from '../../../shared/schemas/governance/survey';
import { createEvent } from '../../../util/dbutils/eventDbService';
import { PROPOSALS } from '../../../shared/enums/governance/PROPOSALS';
import { governanceDb } from '../../../governance/db';
import { Survey } from '../../../shared/interfaces/governance/proposals/Survey';
import { CommonError } from '../../../util/errors';
import { createCommonFeedObject } from '../../../commons/business/createCommonFeedObject';
import { TransactionManager } from '../../../util/dbutils/TransactionManager';


export const createSurvey = async (payload: SurveyArgs, manager: TransactionManager) => {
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


    const governance = await governanceDb.get({ commonId }, true, manager)

    if (governance?.proposals?.SURVEY) {
        const { proposals: { SURVEY: { global, local, limitations } } } = governance;
        const survey = await proposalsDb.add({
            data: {
                votingExpiresOn: global.discussionDuration ? null : Timestamp.fromDate(dayjs().add(global.votingDuration, 'h').toDate()),
                discussionExpiresOn: global.discussionDuration ? Timestamp.fromDate(dayjs().add(global.discussionDuration, 'h').toDate()) : null,
                args: {
                    commonId,
                    proposerId,
                    title,
                    description,
                    images,
                    files,
                    links,
                    circleVisibility,
                },
            },
            local,
            limitations,
            global,
            type: PROPOSALS.SURVEY
        }, manager) as Survey;

        await createEvent({
            userId: proposerId,
            objectId: survey.id,
            type: EVENT_TYPES.SURVEY_CREATED,
        }, manager);

        await createCommonFeedObject(EVENT_TYPES.SURVEY_CREATED, survey.id, manager)

        return survey;
    } else {
        throw new CommonError("Governance definition not found", { payload })
    }


};
