import express, { Application } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { env, logger } from './config';
import routes from './routes';
import { errorHandler, notFoundHandler } from './middleware';

export const createApp = (): Application => {
  const app = express();

  app.use(helmet());

  app.use(
    cors({
      origin: env.NODE_ENV === 'production' ? env.API_BASE_URL : '*',
      credentials: true,
    })
  );

  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  app.use((req, _res, next) => {
    logger.info(`${req.method} ${req.path}`, {
      ip: req.ip,
      userAgent: req.get('user-agent'),
    });
    next();
  });

  app.use('/api', routes);

  app.use(notFoundHandler);

  app.use(errorHandler);

  return app;
};
