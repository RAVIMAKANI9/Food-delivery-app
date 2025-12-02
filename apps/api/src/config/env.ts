import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.string().transform(Number).default('3000'),
  API_BASE_URL: z.string().url().default('http://localhost:3000'),

  MONGODB_URI: z.string().min(1, 'MongoDB URI is required'),
  MONGODB_MAX_POOL_SIZE: z.string().transform(Number).default('10'),
  MONGODB_MIN_POOL_SIZE: z.string().transform(Number).default('2'),

  REDIS_URL: z.string().min(1, 'Redis URL is required'),
  REDIS_TOKEN: z.string().optional(),
  UPSTASH_REDIS_REST_URL: z.string().optional(),
  UPSTASH_REDIS_REST_TOKEN: z.string().optional(),

  RATE_LIMIT_FREE_TIER: z.string().transform(Number).default('5'),
  RATE_LIMIT_PAID_TIER: z.string().transform(Number).default('50'),
  RATE_LIMIT_WINDOW_MINUTES: z.string().transform(Number).default('1'),

  JWT_SECRET: z.string().min(1, 'JWT secret is required'),
  JWT_EXPIRES_IN: z.string().default('7d'),

  BRIEF_DRAFT_TTL_HOURS: z.string().transform(Number).default('24'),
  MAX_BRIEF_SECTIONS: z.string().transform(Number).default('20'),
  MAX_REFINEMENTS_PER_BRIEF: z.string().transform(Number).default('10'),

  LOG_LEVEL: z.enum(['error', 'warn', 'info', 'http', 'debug']).default('info'),
});

export type Env = z.infer<typeof envSchema>;

let env: Env;

try {
  env = envSchema.parse(process.env);
} catch (error) {
  if (error instanceof z.ZodError) {
    // eslint-disable-next-line no-console
    console.error('❌ Environment validation failed:');
    error.errors.forEach((err) => {
      // eslint-disable-next-line no-console
      console.error(`  - ${err.path.join('.')}: ${err.message}`);
    });
    process.exit(1);
  }
  throw error;
}

export { env };
