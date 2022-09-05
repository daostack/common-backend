import { firestore } from 'firebase-admin';
import dayjs from 'dayjs';
import { proposalsDb } from '../../db';
import { EVENT_TYPES } from '../../../shared/enums/EVENT_TYPES';
import { BasicArgsProposal } from '../../../shared/schemas/governance/basicArgsProposal';
import { createEvent } from '../../../util/db/eventDbService';
import { PROPOSALS } from '../../../shared/enums/governance/PROPOSALS';
import { governanceDb } from '../../../governance/db';
import { Survey } from '../../../shared/interfaces/governance/proposals/Survey';
import { CommonError } from '../../../util/errors';


export const createSurvey = async (payload: BasicArgsProposal) => {
    const {
        commonId,
        proposerId,
        title,
        description,
        images,
        files,
        links } = payload;


    const governance = await governanceDb.get({ commonId }, true)

    if (governance?.proposals?.SURVEY) {
        const { proposals: { SURVEY: { global, local, limitations } } } = governance;
        const survey = await proposalsDb.add({
            data: {
                votingExpiresOn: global.discussionDuration ? null : firestore.Timestamp.fromDate(dayjs().add(global.votingDuration, 'h').toDate()),
                discussionExpiresOn: global.discussionDuration ? firestore.Timestamp.fromDate(dayjs().add(global.discussionDuration, 'h').toDate()) : null,
                args: {
                    commonId,
                    proposerId,
                    title,
                    description,
                    images,
                    files,
                    links
                },
            },
            local,
            limitations,
            global,
            type: PROPOSALS.SURVEY
        }) as Survey;

        await createEvent({
            userId: proposerId,
            objectId: survey.id,
            type: EVENT_TYPES.SURVEY_CREATED,
        });

        return survey;
    } else {
        throw new CommonError("Governance definition not found", { payload })
    }


};
