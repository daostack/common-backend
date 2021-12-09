import Redis from 'ioredis';
import { REDISHOST, REDISPORT } from "../../settings";

const port = process.env.NODE_ENV === 'dev' ? 6379 : REDISPORT;
const host = process.env.NODE_ENV === 'dev' ? 'localhost' : REDISHOST;

export const redis = new Redis(port, host);

redis.on('error', err => console.error('ERR:REDIS:', err));
redis.on("ready", () => { console.log('Redis have ready!')})
redis.on("connect", () => { console.log('connect redis success!') })
