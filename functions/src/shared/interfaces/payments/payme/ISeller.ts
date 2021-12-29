import { firestore } from 'firebase-admin';
import { ISellerCreationRequest } from './ISellerCreationRequest';
// naming conventin needs to be camel case when dealing with inner data, snake case when speaking with payme
// after looking at the code I think it's not useful to have all the seller creation request props inside ISeller, it'll just bloat it up
// I think ISeller should only be consistent of { status, createdAt, updatedAt, error(maybe?), sellerId }
// also, since sellers will always be under some user it's better to use userId to query them, so I removed userId from the ISeller as it will be the document identifier

export interface ISeller extends ISellerCreationRequest {
    sellerId: string, // seller ID according to PayMe
    
    createdAt: firestore.Timestamp,
    updatedAt: firestore.Timestamp,
    
    status: string,
    lastError: string
}