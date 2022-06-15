import { ArgumentError, CommonError, NotFoundError } from "../../util/errors";
import { GovernanceCollection } from ".";
import { Governance } from "../../shared/interfaces/governance/Governance";
import { firestore } from "firebase-admin";


interface Query {
    governanceId?: string
    commonId?: string
}

export const get = async ({ governanceId, commonId }: Query): Promise<Governance> => {

    if (!governanceId && !commonId) throw new ArgumentError("No arguemnts (get governance)");

    try {
        if (governanceId) {
            return (await GovernanceCollection.doc(governanceId).get()).data();
        }

        const res = (await GovernanceCollection.where('commonId', '==', commonId).get()).docs[0];
        if (res?.exists) {
            return res.data();
        }

        throw new NotFoundError(governanceId || commonId)

    } catch (e) {
        throw new CommonError('Could not get governance', e);
    }
};

interface TransactionalQuery extends Query {
    transaction: firestore.Transaction
}

export const getGovernanceTransactional = async ({ commonId, governanceId, transaction }: TransactionalQuery, throws = false) => {

    if (!governanceId && !commonId || !transaction) throw new ArgumentError("No arguemnts (get governance)");

    try {
        if (governanceId) {
            const governance = (await transaction.get(GovernanceCollection.doc(governanceId)));

            if (!governance && throws) throw new CommonError("could not get governance", { commonId, governanceId })
            return governance?.data()
        }

        const governance = (await transaction.get(GovernanceCollection.where('commonId', '==', commonId))).docs[0]

        if (!governance && throws) throw new CommonError("could not get governance", { commonId, governanceId })
        return governance?.data()

    } catch (e) {
        throw new CommonError('Could not get governance', e);
    }

}