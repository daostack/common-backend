import axios from 'axios'
import { env } from '../../../shared/configs'
import { string, object } from 'yup'

const createUserSchema = object({
    displayName: string().required(),
    email: string().required(),
    kind: string().required(),
    localId: string().required(),
})
export type CreateUserPayload = {
    displayName: string
    email: string
    password: string
}
export async function createUser(user: CreateUserPayload) {
    const res = await axios.post(
        `http://127.0.0.1:8086/identitytoolkit.googleapis.com/v1/projects/${env.secretManagerProject}/accounts`,
        user,
        { headers: { Authorization: 'Bearer owner' } },
    )
    return createUserSchema.validate(res.data)
}

const signInUserSchema = object({
    idToken: string().required(),
})
export async function signInUser(email: string, password: string) {
    const res = await axios.post(
        'http://127.0.0.1:8086/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=test',
        {
            email,
            password,
        },
        { headers: { Authorization: 'Bearer owner' }, validateStatus: () => true }
    )
    return signInUserSchema.validate(res.data)
}

export async function resetUsers() {
  await axios.delete(`http://127.0.0.1:8086/emulator/v1/projects/${env.secretManagerProject}/accounts`);
}