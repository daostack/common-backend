import sinon from 'sinon'
import { describe, it } from "mocha";
import { expect } from "chai";

import { IEvent } from '../../../shared/interfaces/events/IEvent';
import { EVENT_TYPES } from '../../../shared/enums/EVENT_TYPES';
import { ERROR_CODES } from '../../../shared/enums/ERROR_CODES';

import * as eventDb from '../../../util/db/eventDbService'
import { commonsDb } from '../../../commons/db/common';
import { governanceDb } from '../../../governance/db/index'
import { CommonMembersSubcollectionDb } from '../../../commons/db/commonMembers';

import { createCommonFactory } from '../../__factories__/createCommonFactory';
import { createUserFactory } from '../../__factories__/createUserFactory';
import { createCommonMemberFactory } from '../../__factories__/createCommonMemberFactory';
import { createGovernanceFactory } from '../../__factories__/createGovernanceFactory';

import { addCommonMember } from '../../../commons/business/addCommonMember'
import * as isCommonMember from '../../../commons/business/isCommonMember';

describe("addCommonMember", async () => {
    const common = createCommonFactory({})
    const user = createUserFactory()
    const governance = await createGovernanceFactory({ common })

    const circles = Object.values(governance.circles).map(circle => circle.id)

    const addSpy = sinon.spy();
    const updateSpy = sinon.spy();
    const eventSpy = sinon.spy();

    sinon.stub(CommonMembersSubcollectionDb, "add")
        .callsFake(async ({ commonId, commonMember }) => {
            addSpy({ commonId, commonMember })
            return createCommonMemberFactory({ user, circleIds: [] })
        })

    sinon.stub(governanceDb, 'get')
        .callsFake(async (_args) => governance)

    sinon.stub(commonsDb, "update")
        .callsFake(async ({ memberCount }, commonId) => {
            updateSpy(memberCount, commonId)
            return {}
        });

    sinon.stub(eventDb, 'createEvent')
        .callsFake(async ({ userId, objectId, type }) => {
            eventSpy(userId, objectId, type)
            return {} as IEvent
        })

    const isCommonMemberStub = sinon.stub(isCommonMember, "isCommonMember");

    afterEach(() => {

        isCommonMemberStub.resetHistory()

        addSpy.resetHistory()
        updateSpy.resetHistory()
        eventSpy.resetHistory()
    })

    it('should throw if already a common member', async () => {
        isCommonMemberStub.withArgs(common.id, user.uid).returns((async () => false)())

        try {
            await addCommonMember(common, user.uid, circles, true)
        } catch (e) {
            expect(e).to.be.an('error').with.property('errorCode', ERROR_CODES.ArgumentError)
        }
    })

    it('should call `CommonMembersSubcollectionDb.add` if not common member with correct payload', async () => {
        isCommonMemberStub.withArgs(common.id, user.uid).returns((async () => false)())

        await addCommonMember(common, user.uid, circles, true)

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

        await addCommonMember(common, user.uid, circles, true)

        expect(updateSpy.calledWith(1, common.id)).to.be.true
    })

    it('should call `createEvent` with correct payload if not common member', async () => {
        isCommonMemberStub.withArgs(common.id, user.uid).returns((async () => false)())

        await addCommonMember(common, user.uid, circles, true)

        expect(eventSpy.calledWith(user.uid, common.id, EVENT_TYPES.COMMON_MEMBER_ADDED)).to.be.true
    })
})