import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from "@upstash/redis";

const redis = Redis.fromEnv();

export const uploadLimit = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(20, "3 m"),
    analytics:true,
    prefix: "void_limit_upload"
})

export const retrieveLimit = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(60, "6 m"),
    analytics: true,
    prefix: "void_limit_retrieve",
});