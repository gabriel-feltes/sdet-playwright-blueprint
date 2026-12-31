import { z } from 'zod';

/**
 * Mid/Senior Pattern (2027): Fail-Fast Schema-Validated Configuration.
 * Instead of scattering `process.env.FOO!` non-null assertions across tests
 * (which cause cryptic runtime failures mid-suite), we validate every required
 * environment variable once at startup using Zod.
 */
const envSchema = z.object({
  TEST_ENV: z.enum(['staging', 'prod']).default('staging'),
  UI_BASE_URL: z.string().url().default('https://www.saucedemo.com'),
  SAUCE_STANDARD_USER: z.string().min(1).default('standard_user'),
  SAUCE_LOCKED_OUT_USER: z.string().min(1).default('locked_out_user'),
  SAUCE_PASSWORD: z.string().min(1).default('secret_sauce'),
  API_BASE_URL: z.string().url().default('https://restful-booker.herokuapp.com'),
  API_AUTH_USERNAME: z.string().min(1).default('admin'),
  API_AUTH_PASSWORD: z.string().min(1).default('password123'),
});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error('Invalid environment configuration:', parsedEnv.error.flatten().fieldErrors);
  throw new Error('Environment validation failed. Check your .env file against .env.example.');
}

export const env = parsedEnv.data;
export type AppEnv = z.infer<typeof envSchema>;
