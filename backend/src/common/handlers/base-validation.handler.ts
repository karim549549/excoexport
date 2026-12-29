import { Injectable } from '@nestjs/common';
import { ValidationException } from '../exceptions/validation.exception';

/**
 * Base of every validation handler: one module's business rules. A rule that fails throws,
 * one that passes returns nothing. The flow calls it once and hands it the data it needs.
 * What a schema can check belongs in the schema.
 */
@Injectable()
export abstract class BaseValidationHandler {
  protected fail(message: string, field?: string): never {
    throw new ValidationException(
      message,
      field ? [{ field, message }] : undefined,
    );
  }
}
