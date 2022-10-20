import admin from 'firebase-admin';
import Timestamp = admin.firestore.Timestamp;

import { getUserFullName } from '../utils/getUserFullName';
import { sortByUserNames } from '../utils/sortByUserNames';

import { userDb } from '../../users/db';
import { BankAccountDetailsDb } from '../../payments/db/bankAccountDetails';
import { discussionMessageDb } from '../../discussion/db';
import { PAYMENT_STATUSES } from '../../shared/enums/PAYMENT_STATUSES';
import { GENDERS } from '../../shared/enums/GENDERS';
import { CommonError } from '../../util/errors';
import { genericWhere } from '../../util/db/genericWhere';
import { ProposalsCollection } from '../../proposals/db/proposals/ProposalsCollection';
import { PaymentsCollection } from '../../payments/db/payments/PaymentsCollection';
import { db } from '../../settings';
import { SUBCOLLECTIONS } from '../../shared/enums/COLLECTIONS';
import { commonsDb } from '../../commons/db';
import { isEmpty } from 'lodash'

const getMemberProposalsData = async (commonId: string, userId: string) => {
    if (!commonId || !userId) return null;

    const createdProposals = await genericWhere(ProposalsCollection, { data: { args: { commonId, proposerId: userId } } })

    if (!createdProposals.length) return null;

    return createdProposals.map(
        proposal =>
        ({
            proposal_id: proposal.id,
            proposal_title: proposal.data.args.title
        })
    );
};

const getMemberPayedSumsByCurrencies = async (commonId: string, userId: string) => {
    if (!commonId || !userId) return null;

    const payments = await genericWhere(PaymentsCollection, {
        status: PAYMENT_STATUSES.CONFIRMED,
        commonId,
        userId,
    })

    if (!payments.length) return null;

    return payments.reduce<Record<string, number>>(
        (paymentsByCurrencies, payment) => {
            if (payment.price) {
                const key = `total_${payment.price?.currency}`;

                if (paymentsByCurrencies[key] === undefined) paymentsByCurrencies[key] = 0;

                paymentsByCurrencies[key] += payment.price?.amount * 0.01;
            }

            return paymentsByCurrencies;
        },
        {}
    );
};

const getUserBankAccountDetails = async (userId: string) => {
    const bankAccountDetails = await BankAccountDetailsDb.get(userId)

    if (!bankAccountDetails) return null;

    return Object.fromEntries(
        Object.entries(bankAccountDetails)
            .map(entry =>
                Array.isArray(entry[1])
                    ? [entry[0], JSON.stringify(entry[1])]
                    : entry[0] === 'gender'
                        ? [entry[0], GENDERS[entry[1]]]
                        : entry));
};

const getMemberActivities = async (commonId: string, userId: string) => {
    if (!commonId || !userId) return null;

    const createdPosts = await discussionMessageDb.getDiscussionMessagesByOptions({ commonId, ownerId: userId });

    const createdProposals = await getMemberProposalsData(commonId, userId);

    const memberVotes = (await db.collectionGroup(SUBCOLLECTIONS.Votes)
        .where('commonId', '==', commonId)
        .where('voterId', '==', userId)
        .get()).docs.map(v => v.data())

    if (
        !createdPosts.length
        && !createdProposals
        && !memberVotes.length
    ) return null;

    return ({
        posts_amount: createdPosts.length,
        proposals_amount: createdProposals?.length || 0,
        votings_amount: memberVotes.length,
    });
};

export const getUsersSummaries = async () => {
    const users = await userDb.getMany({});

    const getMemberInCommonsData = async (userId: string) => {
        const commonsUserMemberAt =
            (await db.collectionGroup(SUBCOLLECTIONS.Members)
                .where('userId', '==', userId)
                .get()).docs

        return await Promise.all(commonsUserMemberAt.map(
            async commonMemberRef => {
                const common = await commonsDb.get(commonMemberRef.ref.path.split('/')[1], true)

                return ({
                    common_id: common.id,
                    common_name: common.name,
                    joined_at: commonMemberRef.data().joinedAt,
                    payments: await getMemberPayedSumsByCurrencies(common.id, userId),
                    activities: await getMemberActivities(common.id, userId),
                    proposals: await getMemberProposalsData(common.id, userId)
                })
            }
        ));
    };

    return (await Promise.all(
        users.filter(user => user && !isEmpty(user))
            .map(
                async user => {
                    try {
                        const userSummaries = {
                            id: user.uid,
                            user_name: getUserFullName(user),
                            email: user.email,
                            bank: await getUserBankAccountDetails(user.uid),
                            member_in_commons:
                                JSON.stringify(
                                    await getMemberInCommonsData(user.uid),
                                    (_key, value) => {
                                        if (
                                            !!value
                                            && !!value.seconds
                                            && !!value.nanoseconds
                                        ) return value.toDate
                                            ? String(new Date(value.toDate()).toLocaleString())
                                            : String((new Timestamp(value.seconds, value.nanoseconds)).toDate().toLocaleString());

                                        return value;
                                    }
                                )
                            ,
                        };

                        return userSummaries;
                    } catch (err) {
                        logger.error('[getReportByType getUsersSummaries]', { err, user });
                        throw new CommonError("Couldnt generate reports")
                    }
                }
            ))).sort(sortByUserNames);
};
