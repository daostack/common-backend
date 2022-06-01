import sinon, { SinonStub } from 'sinon'
import { describe, it } from "mocha";
import { expect } from "chai";


import { addCommonMember } from '../../../commons/business/addCommonMember'
import { Common } from "../../../shared/interfaces/commons/Common";
import { COMMON_REGISTERED } from "../../../shared/enums/COMMON_REGISTERED";
import { COMMON_STATE } from "../../../shared/enums/COMMON_STATE";
import { firestore } from "firebase-admin";
import { commonsDb } from '../../../commons/db';
import * as isCommonMember from '../../../commons/business/isCommonMember';
import * as commonMembers from '../../../commons/db/commonMembers';
import { governanceDb } from '../../../governance/db/index'
import * as eventDb from '../../../util/db/eventDbService'
import { CommonMember } from '../../../shared/interfaces/commons/CommonMember';
import { ERROR_CODES } from '../../../shared/enums/ERROR_CODES';
import { IEvent } from '../../../shared/interfaces/events/IEvent';
import { EVENT_TYPES } from '../../../shared/enums/EVENT_TYPES';
import { Circle } from '../../../shared/interfaces/governance/Circles';
import { Governance } from '../../../shared/interfaces/governance/Governance';


describe("addCommonMember", () => {

    const common: Common = {
        name: 'test common',
        byline: 'test byline',
        image: 'test.png',
        description: 'test description',
        links: [],
        searchable: false,
        balance: 0,
        reservedBalance: 0,
        raised: 0,
        proposalCount: 0,
        discussionCount: 0,
        messageCount: 0,
        memberCount: 0,
        register: COMMON_REGISTERED.NA,
        governanceId: 'test-gov-id',
        founderId: 'user',
        state: COMMON_STATE.ACTIVE,
        score: 0,
        id: 'test-common-id',
        createdAt: firestore.Timestamp.now(),
        updatedAt: firestore.Timestamp.now()
    }

    const userId = 'user'

    const circles = { 'circle': true } as { [x in string]: true }

    const reputation = {}

    const setSpy = sinon.spy();
    const updateSpy = sinon.spy();
    const eventSpy = sinon.spy();

    let commonMembersCollectionStub: SinonStub;
    let governanceCollectionStub: SinonStub;
    let eventDbStub: SinonStub;
    let isCommonMemberStub: SinonStub;
    let commonDbStub: SinonStub;

    beforeEach(() => {
        commonMembersCollectionStub = sinon.stub(commonMembers, "CommonMembersSubcollection")
            .callsFake((_commonId) => {
                return {
                    doc: (_userId) => {
                        return {
                            set: async (payload) => {
                                setSpy(payload)
                                return true
                            }
                        }
                    }
                } as unknown as firestore.CollectionReference<CommonMember>
            })

        governanceCollectionStub = sinon.stub(governanceDb, 'get')
            .callsFake(async (_args) => {
                return {
                    circles:
                    {
                        circle:
                            {
                                id: 'testCircle',
                                name: "test",
                                reputation: {},
                                allowedActions: {
                                    VIEW_PROPOSAL: true
                                },
                                allowedProposals: {
                                    FUNDS_ALLOCATION: true
                                }
                            } as Circle
                    }
                } as unknown as Governance
            })

        isCommonMemberStub = sinon.stub(isCommonMember, "isCommonMember");

        commonDbStub = sinon.stub(commonsDb, "update")
            .callsFake(async ({ memberCount }, commonId) => {
                updateSpy(memberCount, commonId)
                return {}
            });

        eventDbStub = sinon.stub(eventDb, 'createEvent')
            .callsFake(async ({ userId, objectId, type }) => {
                eventSpy(userId, objectId, type)
                return {} as IEvent
            })

    })

    afterEach(() => {
        commonMembersCollectionStub.restore()
        governanceCollectionStub.restore()
        isCommonMemberStub.restore()
        commonDbStub.restore()
        eventDbStub.restore()
        setSpy.resetHistory()
        updateSpy.resetHistory()
        eventSpy.resetHistory()
    })


    it('should throw if already a common member', async () => {
        isCommonMemberStub.withArgs(common.id, userId).returns(new Promise((res, _rej) => res(true)))

        try {
            await addCommonMember(common, userId, circles, reputation)
        } catch (e) {
            expect(e).to.be.an('error').with.property('errorCode', ERROR_CODES.ArgumentError)
        }

    })

    it('should call `CommonMembersSubcollection` if not common member with correct payload', async () => {
        isCommonMemberStub.withArgs(common.id, userId).returns(new Promise((res, _rej) => res(false)))

        await addCommonMember(common, userId, circles, reputation)

        expect(setSpy.getCall(0).calledWith(sinon.match({
            userId,
            tokenBalance: 0,
            circles,
            allowedActions: {
                VIEW_PROPOSAL: true
            },
            allowedProposals: {
                FUNDS_ALLOCATION: true
            },
            reputation
        }))).to.be.true
    })

    it('should call `commonsDb.update` if not common member with correct payload', async () => {
        isCommonMemberStub.withArgs(common.id, userId).returns(new Promise((res, _rej) => res(false)))

        await addCommonMember(common, userId, circles, reputation)

        expect(updateSpy.calledWith(1, common.id)).to.be.true
    })

    it('should call `createEvent` with correct payload if not common member', async () => {
        isCommonMemberStub.withArgs(common.id, userId).returns(new Promise((res, _rej) => res(false)))

        await addCommonMember(common, userId, circles, reputation)

        expect(eventSpy.calledWith(userId, common.id, EVENT_TYPES.COMMON_MEMBER_ADDED)).to.be.true
    })
})