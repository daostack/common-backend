import sinon, { SinonStub } from 'sinon'
import { describe, it } from "mocha";
import { expect } from "chai";

import { IEvent } from '../../../shared/interfaces/events/IEvent';
import { EVENT_TYPES } from '../../../shared/enums/EVENT_TYPES';
import { ERROR_CODES } from '../../../shared/enums/ERROR_CODES';

import * as eventDb from '../../../util/db/eventDbService'
import { commonsDb } from '../../../commons/db';
import { governanceDb } from '../../../governance/db/index'
import { CommonMembersSubcollectionDb } from '../../../commons/db/commonMembers';

import { createCommonMock } from '../../__mocks__/createCommonMock';
import { createUserMock } from '../../__mocks__/createUserMock';
import { createCommonMemberMock } from '../../__mocks__/createCommonMemberMock';
import { createGovernanceMock } from '../../__mocks__/createGovernanceMock';

import { addCommonMember } from '../../../commons/business/addCommonMember'
import * as isCommonMember from '../../../commons/business/isCommonMember';

describe("addCommonMember", async () => {
    const common = createCommonMock({})
    const user = createUserMock()
    const governance = await createGovernanceMock({ common })

    const circles = Object.values(governance.circles).map(circle => circle.id)

    let CommonMembersSubcollectionDbStub: SinonStub;
    let governanceCollectionStub: SinonStub;
    let eventDbStub: SinonStub;
    let commonDbStub: SinonStub;

    let isCommonMemberStub: SinonStub;

    const addSpy = sinon.spy();
    const updateSpy = sinon.spy();
    const eventSpy = sinon.spy();

    beforeEach(() => {
        CommonMembersSubcollectionDbStub = sinon.stub(CommonMembersSubcollectionDb, "add")
            .callsFake(async ({ commonId, commonMember }) => {
                addSpy({ commonId, commonMember })
                return createCommonMemberMock({ user, circleIds: [] })
            })

        governanceCollectionStub = sinon.stub(governanceDb, 'get')
            .callsFake(async (_args) => governance)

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

        isCommonMemberStub = sinon.stub(isCommonMember, "isCommonMember");
    })

    afterEach(() => {
        CommonMembersSubcollectionDbStub.restore()
        governanceCollectionStub.restore()
        commonDbStub.restore()
        eventDbStub.restore()

        isCommonMemberStub.restore()

        addSpy.resetHistory()
        updateSpy.resetHistory()
        eventSpy.resetHistory()
    })

    it('should throw if already a common member', async () => {
        isCommonMemberStub.withArgs(common.id, user.uid).returns((async () => false)())

        try {
            await addCommonMember(common, user.uid, circles)
        } catch (e) {
            expect(e).to.be.an('error').with.property('errorCode', ERROR_CODES.ArgumentError)
        }
    })

    it('should call `CommonMembersSubcollectionDb.add` if not common member with correct payload', async () => {
        isCommonMemberStub.withArgs(common.id, user.uid).returns((async () => false)())

        await addCommonMember(common, user.uid, circles)

        expect(addSpy.getCall(0).calledWith(sinon.match({
            commonId: common.id,
            commonMember: {
                userId: user.uid,
                circleIds: circles,
            }
        }))).to.be.true
    })

    it('should call `commonsDb.update` if not common member with correct payload', async () => {
        isCommonMemberStub.withArgs(common.id, user.uid).returns((async () => false)())

        await addCommonMember(common, user.uid, circles)

        expect(updateSpy.calledWith(1, common.id)).to.be.true
    })

    it('should call `createEvent` with correct payload if not common member', async () => {
        isCommonMemberStub.withArgs(common.id, user.uid).returns((async () => false)())

        await addCommonMember(common, user.uid, circles)

        expect(eventSpy.calledWith(user.uid, common.id, EVENT_TYPES.COMMON_MEMBER_ADDED)).to.be.true
    })
})