import { z } from 'zod';

const booleanFromEnv = z
  .enum(['true', 'false'])
  .transform((value) => value === 'true');

export const EnvSchema = z.object({
  DATABASE_URL: z
    .string()
    .regex(/^postgres(ql)?:\/\//, 'must be a postgres:// address'),
  PORT: z.coerce.number().int().positive().default(4000),
  SWAGGER_ENABLED: booleanFromEnv.default(true),
});
export type Env = z.output<typeof EnvSchema>;
