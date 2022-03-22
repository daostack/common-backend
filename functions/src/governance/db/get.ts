import { ArgumentError, CommonError, NotFoundError } from "../../util/errors";
import { GovernanceCollection } from ".";
import { Governance } from "../../shared/interfaces/governance/Governance";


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
        if (res.exists) {
            return res.data();
        }

        throw new NotFoundError(governanceId || commonId)

    } catch (e) {
        throw new CommonError('Could not get governance', e);
    }
};
