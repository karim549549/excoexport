import { z } from 'zod';

export const HealthSchema = z
  .object({ status: z.literal('ok') })
  .meta({ id: 'Health' });
export type HealthDto = z.infer<typeof HealthSchema>;
