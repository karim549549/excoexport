import { z } from 'zod';

/** The body of every error, whatever the route. */
export const ErrorResponseSchema = z
  .object({
    statusCode: z.number().int(),
    message: z.string(),
    errorCode: z.string().describe('Stable name to check in code'),
    fields: z
      .array(z.object({ field: z.string(), message: z.string() }))
      .optional()
      .describe('One entry per wrong input'),
  })
  .meta({ id: 'ErrorResponse' });
export type ErrorResponseDto = z.infer<typeof ErrorResponseSchema>;
