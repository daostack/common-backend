import sinon, { SinonStub } from 'sinon'
import { describe, it } from "mocha";
import { expect } from "chai";

import { firestore } from "firebase-admin";

import { Common } from "../../../shared/interfaces/commons/Common";
import { addCommonMember } from '../../../commons/business/addCommonMember'
import { COMMON_REGISTERED } from "../../../shared/enums/COMMON_REGISTERED";
import { COMMON_STATE } from "../../../shared/enums/COMMON_STATE";
import * as isCommonMember from '../../../commons/business/isCommonMember';
import * as eventDb from '../../../util/db/eventDbService'
import { commonsDb } from '../../../commons/db';
import { governanceDb } from '../../../governance/db/index'
import { CommonMembersSubcollectionDb } from '../../../commons/db/commonMembers';
import { CommonMember } from '../../../shared/interfaces/commons/CommonMember';
import { ERROR_CODES } from '../../../shared/enums/ERROR_CODES';
import { IEvent } from '../../../shared/interfaces/events/IEvent';
import { EVENT_TYPES } from '../../../shared/enums/EVENT_TYPES';
import { Governance } from '../../../shared/interfaces/governance/Governance';
import { circleIndexGuard } from '../../../util/circleIndexGuard';
import { CURRENCIES } from '../../../shared/enums/CURRENCIES';


describe("addCommonMember", () => {

    const common: Common = {
        name: 'test common',
        byline: 'test byline',
        image: 'test.png',
        description: 'test description',
        gallery: [],
        video: null,
        tags: [],
        links: [],
        searchable: false,
        raised: { amount: 0, currency: CURRENCIES.ILS },
        balance: { amount: 0, currency: CURRENCIES.ILS },
        reservedBalance: { amount: 0, currency: CURRENCIES.ILS },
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
        updatedAt: firestore.Timestamp.now(),
        directParent: null
    }

    const userId = 'user'

    const circles = [circleIndexGuard(0)]
    const reputation = {}

    const addSpy = sinon.spy();
    const updateSpy = sinon.spy();
    const eventSpy = sinon.spy();

    let CommonMembersSubcollectionDbStub: SinonStub;
    let governanceCollectionStub: SinonStub;
    let eventDbStub: SinonStub;
    let isCommonMemberStub: SinonStub;
    let commonDbStub: SinonStub;

    beforeEach(() => {
        CommonMembersSubcollectionDbStub = sinon.stub(CommonMembersSubcollectionDb, "add")
            .callsFake(async ({ commonId, commonMember }) => {
                addSpy({ commonId, commonMember })
                return { commonId, commonMember } as unknown as CommonMember
            })

        governanceCollectionStub = sinon.stub(governanceDb, 'get')
            .callsFake(async (_args) => {
                return {
                    circles: {
                        0: {
                            name: "test",
                            reputation: {},
                            allowedActions: {
                                VIEW_PROPOSAL: true
                            },
                            allowedProposals: {
                                FUNDS_ALLOCATION: true
                            },
                            id: "test"
                        }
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
        CommonMembersSubcollectionDbStub.restore()
        governanceCollectionStub.restore()
        isCommonMemberStub.restore()
        commonDbStub.restore()
        eventDbStub.restore()
        addSpy.resetHistory()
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

    it('should call `CommonMembersSubcollectionDb.add` if not common member with correct payload', async () => {
        isCommonMemberStub.withArgs(common.id, userId).returns(new Promise((res, _rej) => res(false)))

        await addCommonMember(common, userId, circles, reputation)

        expect(addSpy.getCall(0).calledWith(sinon.match({
            commonId: 'test-common-id',
            commonMember: {
                userId: 'user',
                circles: { bin: 2147483648, map: { 0: 'test' } },
                allowedActions: { VIEW_PROPOSAL: true },
                allowedProposals: { FUNDS_ALLOCATION: true },
                reputation: {}
            }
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