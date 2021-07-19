import { auth } from 'firebase-admin';
import { PrismaClient } from '@prisma/client';
import { ExpressContext } from 'apollo-server-express';

import { prisma } from '@common/core';
import { Express } from 'express';
import * as admin from 'firebase-admin';
import { logger } from '@common/core';
//import { FirebaseToolkit } from '@common/core';

const credential = admin.credential.cert({
      type: process.env['FIREBASE_TYPE'],
      project_id: process.env['FIREBASE_PROJECT_ID'],
      private_key_id: process.env['FIREBASE_PRIVATE_KEY_ID'],
      private_key: process.env['FIREBASE_PRIVATE_KEY'],
      client_email: process.env['FIREBASE_CLIENT_EMAIL'],
      client_id: process.env['FIREBASE_CLIENT_ID'],
      auth_uri: process.env['FIREBASE_AUTH_URI'],
      token_uri: process.env['FIREBASE_TOKEN_URI'],
      auth_provider_x509_cert_url: process.env['FIREBASE_AUTH_PROVIDER_X509_CERT_URL'],
      client_x509_cert_url: process.env['FIREBASE_CLIENT_X509_CERT_URL']
    } as any);

admin.initializeApp({credential});
//FirebaseToolkit.InitializeFirebase(); // @question so if i call this func that is defined here core/src/domain/toolkit/FirebaseToolkit
// and does the same as admin.initializeApp({credential});, I still get the app not initialized error, so I did it this way, let me know what you think
logger.info('✨  Graphql: Initialized Firebase Admin');

export interface IRequestContext {
  /**
   * Get the authenticated user ID or throw an error
   * if no user is authenticated
   */
  getUserId: () => Promise<string>;

  /**
   * Get the authenticated user decoded token payload
   * or throw an error if no user is authenticated
   */
  getUserDecodedToken: () => Promise<auth.DecodedIdToken>;

  /**
   * The prisma client
   */
  prisma: PrismaClient;

  /**
   * The express request object
   */
  req: Express.Request;

  /**
   * The express response object
   */
  res: Express.Response;
}

export const createRequestContext = ({ req, res, connection }: ExpressContext): IRequestContext => {
  return {
    req,
    res,
    prisma,

    getUserId: async () => {
      let token: string;

      if (connection) {
        token = connection.context.authorization;
      } else {
        token = req.headers.authorization as string;
      }

      // @todo Use custom method for that
      return (await auth().verifyIdToken(token)).uid;
    },

    getUserDecodedToken: async () => {
      // @todo Use custom method for that
      return (await auth().verifyIdToken(req.headers.authorization as string));
    }
  };
};