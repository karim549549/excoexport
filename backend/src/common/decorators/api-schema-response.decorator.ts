import { applyDecorators, SerializeOptions } from '@nestjs/common';
import { ApiResponse } from '@nestjs/swagger';
import type { z } from 'zod';

/**
 * Documents a route's answer in Swagger and serializes it with the same schema, so the
 * document always matches what is sent and undeclared fields never leave the API.
 */
export const ApiSchemaResponse = (options: {
  status: number;
  description: string;
  schema: z.ZodType;
}): MethodDecorator =>
  applyDecorators(
    ApiResponse({
      status: options.status,
      description: options.description,
      standardSchema: options.schema,
    }),
    SerializeOptions({ schema: options.schema }),
  );
