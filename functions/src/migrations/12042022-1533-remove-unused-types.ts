import { db } from "../settings";
import { COLLECTIONS, SUBCOLLECTIONS } from "../shared/enums/COLLECTIONS";
import { FieldValue } from 'firebase-admin/firestore'
import { Governance } from "../shared/interfaces/governance/Governance";
import { Circle } from "../shared/interfaces/governance/Circles";
import { User } from "../shared/interfaces";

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

            batch.set(commonMember.ref, {
                reputation: FieldValue.delete(),
                tokenBalance: FieldValue.delete()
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

    const users = async () => {
        const batches: FirebaseFirestore.WriteBatch[] = []

        const users = (await db.collection(COLLECTIONS.Users).get()).docs

        let batch = db.batch()

        users.forEach((user, index) => {

            const userData = user.data() as User

            batch.set(user.ref, {
                uid: userData.uid,
                email: userData.email || '',
                photoURL: userData.photoURL,
                createdAt: userData.createdAt,
                country: userData.country,
                updatedAt: userData.updatedAt || userData.createdAt,
                intro: userData.intro || '',
                firstName: userData.firstName || '',
                lastName: userData.lastName || '',
                displayName: userData.displayName || '',
                ...(userData?.deleted && { deleted: true }),
                ...(userData?.roles && { roles: userData.roles }),
            })

            if (index % 500 === 0) {
                batches.push(batch);
                batch = db.batch()
            } else if (index === users.length - 1) {
                batches.push(batch)
            }
        })

        return batches
    }

    const governances = async () => {
        const governances = (await db.collection(COLLECTIONS.Governance).get()).docs

        const batches: FirebaseFirestore.WriteBatch[] = []

        let batch = db.batch()

        governances.forEach((governance, index) => {

            const governanceData = governance.data() as Governance

            const circles: Record<string, Circle> = {}

            Object.entries(governanceData.circles).forEach((([key, circle]) => {

                circles[key] = {
                    allowedActions: circle.allowedActions,
                    allowedProposals: circle.allowedProposals,
                    hierarchy: circle.hierarchy,
                    id: circle.id,
                    name: circle.name,
                }
            }))


            batch.set(governance.ref, {
                ...governanceData,
                circles
            })

            if (index % 500 === 0) {
                batches.push(batch);
                batch = db.batch()
            } else if (index === governances.length - 1) {
                batches.push(batch)
            }
        })

        return batches
    }

    return await Promise.all([
        ...await commonMembers(),
        ...await users(),
        ...await governances()].map(batch => batch.commit()))
}

(async () => await migration())()