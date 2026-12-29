import { StandardSchemaValidationPipe } from '@nestjs/common';
import { ValidationException } from '../exceptions/validation.exception';

/** Checks every input declared with a schema and lists each wrong field in the answer. */
export class AppValidationPipe extends StandardSchemaValidationPipe {
  constructor() {
    super({
      exceptionFactory: (issues) =>
        new ValidationException(
          'Validation failed',
          issues.map(({ path = [], message }) => ({
            field: path
              .map((part) => String(typeof part === 'object' ? part.key : part))
              .join('.'),
            message,
          })),
        ),
    });
  }
}
