import admin from 'firebase-admin';
import Timestamp = admin.firestore.Timestamp;

import {
    getUserFullName,
    sortByUserNames,
} from '../helpers';

import { userDb } from '../../users/database';
import { commonDb } from '../../common/database';
import { proposalDb } from '../../proposals/database';
import { paymentDb } from '../../payments/db/payments';
import { BankAccountDetailsDb } from '../../payments/db/bankAccountDetails';
import { discussionMessageDb } from '../../discussionMessage/database'
import { PAYMENT_STATUSES } from '../../shared/enums/PAYMENT_STATUSES';
import { GENDERS } from '../../shared/enums/GENDERS';
import { ICommon } from '../../shared/interfaces';

export const getUsersSummaries = async () => {
    const users = await userDb.getMany({});

    const nonEmtyCommons = (await commonDb.getMany({})).filter(common => !!common.members.length);

    const getUserBankAccountDetails = async (userId: string) => {
        const bankAccountDetails = (await BankAccountDetailsDb.getMany({userId}))[0];

        if(!bankAccountDetails) return null;

        return Object.fromEntries(
            Object.entries(bankAccountDetails)
            .map(
                entry =>
                    Array.isArray(entry[1])
                    ? [entry[0], JSON.stringify(entry[1])]
                    : entry[0] === 'gender'
                        ? [entry[0], GENDERS[entry[1]]]
                        : entry
            )
        );
    };

    const getCommonsMemberingData = async (commons: Array<ICommon>, userId: string) => {
        const commonMembers = commons.filter(common => !!common.members.filter(member => (member.userId === userId)).length);

        const getMemberPayedSumsByCurrencies = async (commonId: string, userId: string) => {
            if(!commonId || !userId) return null;

            const payments = await paymentDb.getMany(
                {
                    status: PAYMENT_STATUSES.CONFIRMED,
                    commonId,
                    userId,
                }
            );

            if(!payments.length) return null;
        
            return payments.reduce(
                (paymentsByCurrencies, payment) => {
                    if(
                        payment.amount
                        && payment.amount?.currency
                        && (payment.amount?.amount || payment.amount?.amount === 0)
                    ) {
                        const key = `total_${payment.amount?.currency}`;
        
                        if(paymentsByCurrencies[key] === undefined) paymentsByCurrencies[key] = 0;
        
                        paymentsByCurrencies[key] += payment.amount?.amount * 0.01;
                    }
        
                    return paymentsByCurrencies;
                },
                {}
            );
        };

        const getMemberProposalsData = async (commonId: string, userId: string) => {
            if(!commonId || !userId) return null;

            const createdProposals = await proposalDb.getMany({
                commonId,
                proposerId: userId,
            });

            if(!createdProposals.length) return null;

            return createdProposals.map(
                proposal =>
                    (
                        {
                            proposal_id: proposal.id,
                            proposal_title: (proposal.description as any)?.title || (proposal.description as any)?.description || '',
                        }
                    )
            );
        };

        const getMemberActivities = async (commonId: string, userId: string) => {
            if(!commonId || !userId) return null;

            const createdPosts = await discussionMessageDb.getDiscussionMessagesByOptions(
                {
                    commonId,
                    ownerId: userId
                }
            );

            const createdProposals = await getMemberProposalsData(commonId, userId);
        
            const memberVotes = (
                await proposalDb.getMany({ commonId })
            )
                .reduce(
                    (votes, proposal) =>
                        (
                            proposal.votes.length
                            ? proposal.votes.map(vote => (vote.voterId === userId) && votes.push(vote)) && votes
                            : votes
                        ),
                    []
                );

            if(
                !createdPosts.length
                && !createdProposals
                && !memberVotes.length
            ) return null;

            return (
                {
                    posts_amount: createdPosts.length,
                    proposals_amount: createdProposals ? createdProposals.length : 0,
                    votings_amount: memberVotes.length,
                }
            );
        };

        return await Promise.all(commonMembers.map(
            async common => (
                    {
                        common_id: common.id,
                        common_name: common.name,
                        joined_at: common.members.find(member => member.userId === userId).joinedAt,
                        payments: await getMemberPayedSumsByCurrencies(common.id, userId),
                        activities: await getMemberActivities(common.id, userId),
                        proposals: await getMemberProposalsData(common.id, userId)
                    }
            )
        ));
    };

    return (await Promise.all(
        users
            .map(
                async user => {
                    try {
                        const userSummaries = {
                            id: user.uid,
                            user_name: getUserFullName(user),
                            email: user.email,
                            bank: await getUserBankAccountDetails(user.uid),
                            membering: nonEmtyCommons.length
                                        ? JSON.stringify(
                                            await getCommonsMemberingData(nonEmtyCommons, user.uid),
                                            (_key, value) => {
                                                if(
                                                    !!value
                                                    && !!value.seconds
                                                    && !!value.nanoseconds
                                                ) return value.toDate
                                                        ? String(new Date(value.toDate()).toLocaleString())
                                                        : String((new Timestamp(value.seconds, value.nanoseconds)).toDate().toLocaleString());

                                                return value;
                                            }
                                        )
                                        : null,
                        };

                        return userSummaries;
                    } catch(err) {
                        logger.error('[getReportByType getUsersSummaries]', err);
                        return null;
                    }
                }
    ))).sort(sortByUserNames);
};
