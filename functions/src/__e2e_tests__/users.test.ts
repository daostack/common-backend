import { it, expect, describe, afterAll } from 'vitest'
import { signInUser } from './utils/firebase/auth'
import { ApiEndpoints, api } from './api'
import { resetEnvironment } from './utils/reset'
import { firebaseUserFactory } from './fixtures/firebaseUser'

describe('/users/create endpoint', () => {
    afterAll(async () => {
        await resetEnvironment()
    })

    it('Requires authentication', async () => {
        const payload = {}
        const res = await api.post(ApiEndpoints.CreateUser, payload)

        expect(res.status).toBe(401)
    })

    it('Should create user', async () => {
        const firebaseUser = await firebaseUserFactory.create();
        const auth = await signInUser(firebaseUser.email, firebaseUser.password);

        const payload = {
            photoURL: 'http://www.test.com/index.png',
            firstName: 'Test',
            lastName: 'Test',
        }
        const res = await api.post(ApiEndpoints.CreateUser, payload, {
            headers: {
                Authorization: `${auth.idToken}`,
            },
        })

        expect(res.status).toBe(200)
        expect(res.data.uid).toBe(firebaseUser.uid)
    })

    it('Should not create user if missing required fields', async () => {
        const firebaseUser = await firebaseUserFactory.create();
        const auth = await signInUser(firebaseUser.email, firebaseUser.password);

        const payload = {}
        const res = await api.post(ApiEndpoints.CreateUser, payload, {
            headers: {
                Authorization: `${auth.idToken}`,
            },
        })

        expect(res.status).toBe(400)
        expect(JSON.stringify(res.data.data.errors)).to.include('required field')
    })
})
