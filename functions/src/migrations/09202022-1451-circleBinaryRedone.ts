// https://github.com/daostack/common-backend/pull/1451
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-nocheck
import { commonsDb } from "../commons/db/common"
import { CommonMembersSubcollection } from "../commons/db/commonMembers/CommonMembersSubcollection"
import { GovernanceCollection } from "../governance/db/GovernanceCollection"
import { ProposalsCollection } from "../proposals/db/proposals/ProposalsCollection"
import { db } from "../settings"
import { numberToBinary } from "../util/helpers/circlesBinary"
import { FieldValue } from 'firebase-admin/firestore'
import { PROPOSALS } from "../shared/enums/governance/PROPOSALS"
import { GlobalDefinition } from '../shared/interfaces/governance/proposals/BaseProposal'
import { MemberAdmittance } from "../shared/interfaces/governance/proposals/MemberAdmittance"
import { circleIndexGuard } from "../util/circleIndexGuard"
import { GovDefinitionAssignCircle } from "../shared/interfaces/governance/proposals"

/**
 * -- Governance and Proposals
 * Weight changed to CirclesMap
 * member admittance default circle is now string (uuid)
 * Assign/Remove circle key in proposals is now uuid instead of index
 * circles changed from array to object as { [index]: Circle }
 * 
 * -- Common members
 * Assign/Remove circle key in proposals is now uuid instead of index
 * circleIds removed
 * circles is now CirclesMap
 */


const governanceMigration = async () => {
    console.log('running governance migration...')
    try {

        await Promise.all(
            (await GovernanceCollection.get()).docs.map(async gov => {

                const batch = db.batch()
                const governance = gov.data();
                const common = await commonsDb.get(governance.commonId, false)
                if (!common) console.log('common doesnt exists', governance.commonId)
                const proposals = (await ProposalsCollection.where("data.args.commonId", "==", common.id).get()).docs

                const commonMembers = (await CommonMembersSubcollection(common.id).get()).docs

                proposals.forEach(proposal => {
                    batch.set(proposal.ref, {
                        global: {
                            ...proposal.data().global,
                            weights: proposal.data().global?.weights.map(w => {
                                const circlesBin = w.circles as unknown as number
                                const circlesBinArray = Array.from(numberToBinary(circlesBin), Number)

                                return {
                                    circles: {
                                        bin: circlesBin,
                                        map: Object.entries(governance.circles).reduce(
                                            (prev, [_key, circle], index) => {
                                                if (circlesBinArray[index]) return { ...prev, [index]: circle.id }
                                                else return prev
                                            }, {}
                                        )
                                    },
                                    value: w.value
                                }
                            })
                        }
                    }, { merge: true })

                    if (proposal.data().type === PROPOSALS.MEMBER_ADMITTANCE) {
                        batch.set(proposal.ref, {
                            local: {
                                defaultCircle:
                                    governance.circles[0]?.id,
                                optimisticAdmittance: false
                            }
                        }, { merge: true })
                    }
                })

                commonMembers.forEach(commonMember => {
                    const circlesBinArray = Array.from(numberToBinary(commonMember.data().circles as unknown as number), Number)

                    batch.set(commonMember.ref, {
                        circles: {
                            bin: commonMember.data().circles as unknown as number,
                            map: Object.entries(governance.circles).reduce(
                                (prev, [_str, circle], index) => {
                                    if (circlesBinArray[index]) return { ...prev, [index]: circle.id }
                                    else return prev
                                }, {}
                            )
                        },
                        circlesIds: FieldValue.delete()
                    }, { merge: true })

                    if (commonMember.data().allowedProposals.ASSIGN_CIRCLE) {

                        batch.set(commonMember.ref, {
                            allowedProposals: {
                                ASSIGN_CIRCLE: {
                                    ...(commonMember.data().allowedProposals.ASSIGN_CIRCLE && Object.entries(commonMember.data().allowedProposals.ASSIGN_CIRCLE).reduce(
                                        (prev, [index, _bool]) => {
                                            return {
                                                ...prev,
                                                [governance.circles[index].id]: true,
                                                [index]: FieldValue.delete()
                                            }
                                        }, {}
                                    ))
                                }
                            }
                        }, { merge: true })

                    }
                    if (commonMember.data().allowedProposals.REMOVE_CIRCLE) {

                        batch.set(commonMember.ref, {
                            allowedProposals: {
                                REMOVE_CIRCLE: {
                                    ...(commonMember.data().allowedProposals.REMOVE_CIRCLE && Object.entries(commonMember.data().allowedProposals.REMOVE_CIRCLE).reduce(
                                        (prev, [index, _bool]) => {
                                            return {
                                                ...prev,
                                                [governance.circles[index].id]: true,
                                                [index]: FieldValue.delete()
                                            }
                                        }, {}
                                    ))
                                }
                            }
                        }, { merge: true })

                    }
                })


                Object.entries(governance.proposals).forEach(([key, proposal]) => {

                    if (key === PROPOSALS.ASSIGN_CIRCLE || key === PROPOSALS.REMOVE_CIRCLE) {
                        const proposalKey = key as PROPOSALS
                        const proposalDefinition = proposal as GovDefinitionAssignCircle;

                        Object.entries(proposalDefinition).forEach(([index, proposal]) => {

                            batch.set(gov.ref, {
                                proposals: {
                                    [proposalKey]: {
                                        [governance.circles[circleIndexGuard(index)].id]: {
                                            ...proposal,
                                            global: {
                                                ...proposal.global,
                                                weights: proposal.global?.weights.map(w => {
                                                    const circlesBin = w.circles as unknown as number
                                                    const circlesBinArray = Array.from(numberToBinary(circlesBin), Number)

                                                    return {
                                                        circles: {
                                                            bin: circlesBin,
                                                            map: Object.entries(governance.circles).reduce(
                                                                (prev, [_key, circle], index) => {
                                                                    if (circlesBinArray[index]) return { ...prev, [index]: circle.id }
                                                                    else return prev
                                                                }, {}
                                                            )
                                                        },
                                                        value: w.value
                                                    }
                                                })
                                            }
                                        },
                                        [index]: FieldValue.delete()
                                    }
                                }
                            }, { merge: true })
                        })

                    } else {
                        const proposalKey = key as PROPOSALS
                        const proposalDefinition = proposal as MemberAdmittance;

                        const global: GlobalDefinition = {
                            ...proposalDefinition.global,
                            weights: proposalDefinition.global?.weights.map(w => {
                                const circlesBin = w.circles as unknown as number
                                const circlesBinArray = Array.from(numberToBinary(circlesBin), Number)

                                return {
                                    circles: {
                                        bin: circlesBin,
                                        map: Object.entries(governance.circles).reduce(
                                            (prev, [_key, circle], index) => {
                                                if (circlesBinArray[index]) return { ...prev, [index]: circle.id }
                                                else return prev
                                            }, {}
                                        )
                                    },
                                    value: w.value
                                }
                            })
                        }

                        batch.set(gov.ref, {
                            proposals: {
                                [proposalKey]: {
                                    global
                                }
                            }
                        }, { merge: true })


                        if (key === PROPOSALS.MEMBER_ADMITTANCE && governance.proposals.MEMBER_ADMITTANCE) {
                            batch.set(gov.ref, {
                                proposals: {
                                    MEMBER_ADMITTANCE: {
                                        local: {
                                            defaultCircle:
                                                governance.circles[0]?.id,
                                            optimisticAdmittance: false
                                        }
                                    }
                                }
                            }, { merge: true })
                        }
                    }


                })



                batch.set(gov.ref, {
                    circles: Object.entries(governance.circles).reduce(
                        (prev, [_key, circle], index) => {
                            return {
                                ...prev, [index]: {
                                    ...circle, allowedProposals:
                                    {
                                        ...circle.allowedProposals,
                                        ...(circle.allowedProposals?.ASSIGN_CIRCLE &&
                                        {
                                            ASSIGN_CIRCLE: Object.keys(circle.allowedProposals?.ASSIGN_CIRCLE).reduce((prev, key) => {
                                                return { ...prev, [governance.circles[key].id]: true }
                                            }, {})
                                        }),
                                        ...(circle.allowedProposals?.REMOVE_CIRCLE &&
                                        {
                                            REMOVE_CIRCLE: Object.keys(circle.allowedProposals?.REMOVE_CIRCLE).reduce((prev, key) => {
                                                return { ...prev, [governance.circles[key].id]: true }
                                            }, {})
                                        })
                                    }
                                }
                            }
                        }, {}
                    )
                }, { merge: true })

                return await batch.commit()
            })

        )
        console.log('Finished succesfully governance migration!')

    } catch (e) {
        console.error('governance migration failed', e)
    }
}



(async () => {
    await governanceMigration();
})()