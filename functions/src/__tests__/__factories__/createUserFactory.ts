import { faker } from "@faker-js/faker";
import { v4 } from "uuid";
import { User } from "../../shared/interfaces";
import { Timestamp } from 'firebase-admin/firestore';


export const createUserFactory = (): User => ({
    uid: v4(),

    email: faker.internet.email(),
    phoneNumber: faker.phone.number('+972 ## ### ### #'),
    country: faker.address.countryCode(),

    photoURL: faker.image.imageUrl(),
    intro: faker.company.bs(),

    firstName: faker.name.firstName(),
    lastName: faker.name.lastName(),
    displayName: faker.hacker.abbreviation(),
    createdAt: Timestamp.fromDate(faker.date.past()),
    updatedAt: Timestamp.fromDate(faker.date.past())
}) 