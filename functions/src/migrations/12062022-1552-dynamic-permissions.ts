import { db } from "../settings";
import { SUBCOLLECTIONS } from "../shared/enums/COLLECTIONS";
import { FieldValue } from 'firebase-admin/firestore'

/**
 * remove reputation, tokenBalance from CommonMember
 * remove reputation from Circle
 * remove tokens from User
 */
const migration = async () => {


    const commonMembers = async () => {
        const batches: FirebaseFirestore.WriteBatch[] = []

        const commonMembers = (await db.collectionGroup(SUBCOLLECTIONS.Members).get()).docs

        let batch = db.batch()

        commonMembers.forEach((commonMember, index) => {

            const commonMemberData = commonMember.data()

            batch.set(commonMember.ref, {
                ...commonMemberData,
                circleIds: [...new Set(Object.values(commonMemberData.circles.map))],
                allowedActions: FieldValue.delete(),
                allowedProposals: FieldValue.delete(),
                circles: FieldValue.delete(),
            }, { merge: true })

            if (index % 500 === 0) {
                batches.push(batch);
                batch = db.batch()
            } else if (index === commonMembers.length - 1) {
                batches.push(batch)
            }
        })

        return batches
    }


    return await Promise.all([
        ...await commonMembers()
    ].map(batch => batch.commit()))
}

(async () => await migration())()