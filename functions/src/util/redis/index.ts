import Redis from 'ioredis';
import { REDISHOST, REDISPORT } from "../../settings";

const port = process.env.NODE_ENV === 'local' ? 6379 : REDISPORT;
const host = process.env.NODE_ENV === 'local' ? 'localhost' : REDISHOST;

export const redis = new Redis(port, host);

redis.on('error', err => logger.error('ERR:REDIS', err));
