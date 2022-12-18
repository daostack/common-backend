import Redis from 'ioredis';
import Redlock from 'redlock';
import { REDISHOST, REDISPORT } from "../../settings";
import { ENVIRONMENTS } from '../../shared/enums/ENVIRONMENTS';

const port = process.env.NODE_ENV === ENVIRONMENTS.LOCAL ? 6379 : REDISPORT;
const host = process.env.NODE_ENV === ENVIRONMENTS.LOCAL ? 'localhost' : REDISHOST;

export const redis = new Redis(port, host);

export const redlock = new Redlock(
    [redis],
    {
        driftFactor: 0.01,
        retryCount: 10,
        retryDelay: 200,
        retryJitter: 200
    }
)

redis.on('error', err => logger.error('ERR:REDIS', err));
