import redisClient from '../config/redisClient.js';

const WINDOW_SIZE_IN_SECONDS = 60; // 1 minute window
const MAX_WINDOW_REQUEST_COUNT = 10; // 10 requests per minute

export const rateLimiter = async (req, res, next) => {
    try {
        const ip = req.ip; // Get user's IP address
        const key = `rate-limit:${ip}`;

        // Get the current number of requests for this IP
        let requestCount = await redisClient.get(key);
        
        if (requestCount === null) {
            // If it's the first request, set the count to 1 with an expiration
            await redisClient.set(key, 1, { EX: WINDOW_SIZE_IN_SECONDS });
        } else {
            // If the key exists, just increment it
            requestCount = await redisClient.incr(key);
        }

        if (requestCount > MAX_WINDOW_REQUEST_COUNT) {
            return res.status(429).send('Too many requests. Please try again later.');
        }

        next();
    } catch (error) {
        next(error);
    }
};