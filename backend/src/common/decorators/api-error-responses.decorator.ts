import { applyDecorators } from '@nestjs/common';
import { ApiResponse } from '@nestjs/swagger';
import { ErrorResponseSchema } from '../dto/error-response.dto';

const DESCRIPTIONS = {
  400: 'The input is wrong',
  404: 'Not found',
  500: 'Unexpected error',
  503: 'The catalog is not loaded yet',
} as const;

/** Documents the errors a route can answer with. A 500 is always listed. */
export const ApiErrorResponses = (
  ...statuses: (keyof typeof DESCRIPTIONS)[]
): MethodDecorator =>
  applyDecorators(
    ...[...statuses, 500 as const].map((status) =>
      ApiResponse({
        status,
        description: DESCRIPTIONS[status],
        standardSchema: ErrorResponseSchema,
      }),
    ),
  );
