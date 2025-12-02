import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { getRedisClient } from '../config/redis';
import { HealthCheckResponse } from '../types/api';
import { logger } from '../config/logger';

export const healthCheck = async (
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    let databaseStatus: 'connected' | 'disconnected' = 'disconnected';
    let redisStatus: 'connected' | 'disconnected' = 'disconnected';

    const MONGOOSE_CONNECTED = 1;
    // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-comparison
    if (mongoose.connection.readyState === MONGOOSE_CONNECTED) {
      databaseStatus = 'connected';
    }

    try {
      const redisClient = getRedisClient();
      const pingResult = await redisClient.ping();
      if (pingResult === 'PONG') {
        redisStatus = 'connected';
      }
    } catch (error) {
      logger.warn('Redis health check failed:', error);
    }

    const isHealthy = databaseStatus === 'connected' && redisStatus === 'connected';

    const response: HealthCheckResponse = {
      status: isHealthy ? 'healthy' : 'unhealthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      services: {
        database: databaseStatus,
        redis: redisStatus,
      },
    };

    res.status(isHealthy ? 200 : 503).json(response);
  } catch (error) {
    next(error);
  }
};
