import { Request, Response, NextFunction } from 'express';
import rateLimit from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import { getRedisClient } from '../config/redis';
import { logger } from '../config/logger';
import { RATE_LIMITS } from '../config/constants';

export interface RateLimiterOptions {
  requestsPerWindow: number;
  windowMinutes?: number;
  keyGenerator?: (req: Request) => string;
  skipSuccessfulRequests?: boolean;
  skipFailedRequests?: boolean;
}

export const createRateLimiter = (options: RateLimiterOptions) => {
  const {
    requestsPerWindow,
    windowMinutes = RATE_LIMITS.WINDOW_MINUTES,
    keyGenerator,
    skipSuccessfulRequests = false,
    skipFailedRequests = false,
  } = options;

  try {
    const redisClient = getRedisClient();

    return rateLimit({
      windowMs: windowMinutes * 60 * 1000,
      max: requestsPerWindow,
      standardHeaders: true,
      legacyHeaders: false,
      skipSuccessfulRequests,
      skipFailedRequests,
      keyGenerator: keyGenerator || ((req: Request) => req.ip || 'unknown'),
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      store: new RedisStore({
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        sendCommand: async (...args: readonly string[]): Promise<any> => {
          return redisClient.call(args[0], ...args.slice(1));
        },
        prefix: 'rl:',
      }) as any,
      handler: (req: Request, res: Response) => {
        logger.warn('Rate limit exceeded', {
          ip: req.ip,
          path: req.path,
          limit: requestsPerWindow,
        });
        res.status(429).json({
          success: false,
          error: 'Too many requests',
          message: `Rate limit exceeded. Maximum ${requestsPerWindow} requests per ${windowMinutes} minute(s).`,
          retryAfter: res.getHeader('Retry-After'),
        });
      },
    });
  } catch (error) {
    logger.error('Failed to create rate limiter with Redis store:', error);

    return rateLimit({
      windowMs: windowMinutes * 60 * 1000,
      max: requestsPerWindow,
      standardHeaders: true,
      legacyHeaders: false,
      skipSuccessfulRequests,
      skipFailedRequests,
      keyGenerator: keyGenerator || ((req: Request) => req.ip || 'unknown'),
      handler: (req: Request, res: Response) => {
        logger.warn('Rate limit exceeded (memory store)', {
          ip: req.ip,
          path: req.path,
          limit: requestsPerWindow,
        });
        res.status(429).json({
          success: false,
          error: 'Too many requests',
          message: `Rate limit exceeded. Maximum ${requestsPerWindow} requests per ${windowMinutes} minute(s).`,
          retryAfter: res.getHeader('Retry-After'),
        });
      },
    });
  }
};

export const freeTierRateLimiter = (req: Request, res: Response, next: NextFunction) => {
  const limiter = createRateLimiter({
    requestsPerWindow: RATE_LIMITS.FREE_TIER_REQUESTS,
  });
  return limiter(req, res, next);
};

export const paidTierRateLimiter = (req: Request, res: Response, next: NextFunction) => {
  const limiter = createRateLimiter({
    requestsPerWindow: RATE_LIMITS.PAID_TIER_REQUESTS,
  });
  return limiter(req, res, next);
};
