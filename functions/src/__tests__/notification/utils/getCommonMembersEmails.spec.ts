import sinon from 'sinon'
import { describe, it } from "mocha";
import { expect } from "chai";

import { userDb } from '../../../users/db';

import { getUserEmails } from "../../../notification/utils/getUserEmails"
import { User } from '../../../shared/interfaces';
import { createUserMock } from '../../../__tests__/utils/createUserMock';

describe('getCommonMembersEmails', () => {

    const userValidEmail = createUserMock() as { email: string } & User
    const userValidEmail2 = { ...createUserMock(), email: 'dup@email.com' }
    const userValidEmail2dupe = { ...createUserMock(), email: 'dup@email.com' }
    const userWithoutEmail = { ...createUserMock(), email: undefined }
    const userInvalidEmail = { ...createUserMock(), email: 'invalid' }

    const users = {
        [userValidEmail.uid]: userValidEmail,
        [userValidEmail2.uid]: userValidEmail2,
        [userValidEmail2dupe.uid]: userValidEmail2dupe,
        [userWithoutEmail.uid]: userInvalidEmail,
        [userInvalidEmail.uid]: userInvalidEmail
    }

    const userIds = [
        userValidEmail.uid,
        userValidEmail2.uid,
        userValidEmail2dupe.uid,
        userInvalidEmail.uid,
        userWithoutEmail.uid
    ]

    sinon.stub(userDb, 'get')
        .callsFake(async (userId: string) => users[userId])

    it('should return all valid emails when a user have email', async () => {
        const emails = await getUserEmails(userIds, {})

        expect(emails).to.have.all.members([userValidEmail.email, userValidEmail2.email])
    })

    it('should return all emails expect filtered emails', async () => {
        const emails = await getUserEmails(userIds, { emails: [userValidEmail.email] })

        expect(emails).to.have.all.members([userValidEmail2.email])
    })

    it('should return all emails expect filtered userIds', async () => {
        const emails = await getUserEmails(userIds, { userIds: [userValidEmail.uid] })

        expect(emails).to.have.all.members([userValidEmail2.email])
    })

})