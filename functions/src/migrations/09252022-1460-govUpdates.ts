import { db } from "../settings";
import { COLLECTIONS, SUBCOLLECTIONS } from "../shared/enums/COLLECTIONS";
import { generateCirclesBinaryNumber } from "../util/helpers/circlesBinary";
import { FieldValue } from 'firebase-admin/firestore'

const migration = async () => {

    const govs = await db.collection(COLLECTIONS.Governance).get();

    const mvpGovs = govs.docs.filter(g => Object.values(g.data().circles).length === 3)
    const dsgGov = govs.docs.filter(g => Object.values(g.data().circles).length === 5)
    const subcommonGovs = govs.docs.filter(g => Object.values(g.data().circles).length === 1)

    await Promise.all(mvpGovs.map(async gov => {
        const governance = gov.data();
        try {

            const batch = db.batch()


            console.log('starting for ', { commonId: governance.commonId, governanceId: governance.id })

            const commonMembers = (await db.collection(COLLECTIONS.Commons).doc(governance.commonId).collection(SUBCOLLECTIONS.Members).get()).docs

            batch.set(gov.ref, {
                circles: {
                    0: {
                        name: 'Contributor'
                    },
                    2: {
                        allowedActions: {
                            UPDATE_COMMON: true
                        },
                        allowedProposals: {
                            DELETE_COMMON: true
                        }
                    }
                },
                actions: {
                    UPDATE_COMMON: true
                },
                proposals: {
                    "DELETE_COMMON": {
                        "global": {
                            "weights": [{
                                "circles": {
                                    bin: generateCirclesBinaryNumber([2]), map: { 2: governance.circles[2].id }
                                }, "value": 100
                            }],
                            "quorum": 60,
                            "minApprove": 50,
                            "maxReject": 20,
                            "votingDuration": 48,
                            "discussionDuration": 0
                        },
                        "local": {},
                        "limitations": {}
                    }
                }
            }, { merge: true })

            commonMembers.forEach(member => {
                if (member.data().circles.map[2] === governance.circles[2].id) {
                    batch.set(member.ref, {
                        allowedActions: {
                            UPDATE_COMMON: true
                        },
                        allowedProposals: {
                            DELETE_COMMON: true
                        }
                    }, { merge: true })
                }
            })

            await batch.commit()

            console.log('succeded for', { commonId: governance.commonId, governanceId: governance.id })

        } catch (e) {
            console.error('failed for', { commonId: governance.commonId, governanceId: governance.id, error: e })
        }
    }))

    await Promise.all(dsgGov.map(async gov => {
        const governance = gov.data();
        try {

            const batch = db.batch()


            console.log('starting for ', { commonId: governance.commonId, governanceId: governance.id })

            const commonMembers = (await db.collection(COLLECTIONS.Commons).doc(governance.commonId).collection(SUBCOLLECTIONS.Members).get()).docs

            batch.set(gov.ref, {
                circles: {
                    3: {
                        allowedActions: {
                            UPDATE_COMMON: true
                        },
                        allowedProposals: {
                            DELETE_COMMON: true
                        }
                    }
                },
                actions: {
                    UPDATE_COMMON: true
                },
                proposals: {
                    "DELETE_COMMON": {
                        "global": {
                            "weights": [{
                                "circles": {
                                    bin: generateCirclesBinaryNumber([3]), map: { 3: governance.circles[3].id }
                                }, "value": 100
                            }],
                            "quorum": 60,
                            "minApprove": 50,
                            "maxReject": 20,
                            "votingDuration": 48,
                            "discussionDuration": 0
                        },
                        "local": {},
                        "limitations": {}
                    }
                }
            }, { merge: true })

            commonMembers.forEach(member => {
                if (member.data().circles.map[3] === governance.circles[3].id) {
                    batch.set(member.ref, {
                        allowedActions: {
                            UPDATE_COMMON: true
                        },
                        allowedProposals: {
                            DELETE_COMMON: true
                        }
                    }, { merge: true })
                }
            })

            await batch.commit()

            console.log('succeded for', { commonId: governance.commonId, governanceId: governance.id })

        } catch (e) {
            console.error('failed for', { commonId: governance.commonId, governanceId: governance.id, error: e })
        }
    }))

    await Promise.all(subcommonGovs.map(async gov => {
        const governance = gov.data();
        try {

            const batch = db.batch()


            console.log('starting for ', { commonId: governance.commonId, governanceId: governance.id })

            const commonMembers = (await db.collection(COLLECTIONS.Commons).doc(governance.commonId).collection(SUBCOLLECTIONS.Members).get()).docs

            batch.set(gov.ref, {
                circles: {
                    0: {
                        allowedActions: {
                            UPDATE_COMMON: true
                        },
                        allowedProposals: {
                            DELETE_COMMON: true
                        }
                    }
                },
                actions: {
                    UPDATE_COMMON: true
                },
                proposals: {
                    "DELETE_COMMON": {
                        "global": {
                            "weights": [{
                                "circles": {
                                    bin: generateCirclesBinaryNumber([0]), map: { 0: governance.circles[0].id }
                                }, "value": 100
                            }],
                            "quorum": 60,
                            "minApprove": 50,
                            "maxReject": 20,
                            "votingDuration": 48,
                            "discussionDuration": 0
                        },
                        "local": {},
                        "limitations": {}
                    },
                    "MEMBER_ADMITTANCE": FieldValue.delete()
                }
            }, { merge: true })

            commonMembers.forEach(member => {
                if (member.data().circles.map[0] === governance.circles[0].id) {
                    batch.set(member.ref, {
                        allowedActions: {
                            UPDATE_COMMON: true
                        },
                        allowedProposals: {
                            DELETE_COMMON: true
                        }
                    }, { merge: true })
                }
            })

            await batch.commit()

            console.log('succeded for', { commonId: governance.commonId, governanceId: governance.id })

        } catch (e) {
            console.error('failed for', { commonId: governance.commonId, governanceId: governance.id, error: e })
        }
    }))

}

(async () => {
    await migration()
})()