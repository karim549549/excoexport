import { HttpStatus } from '@nestjs/common';
import type { ErrorResponseDto } from '../dto/error-response.dto';
import { CustomHttpException } from './custom-http.exception';

/** The one answer to wrong input, from the request schemas and the validation handlers. */
export class ValidationException extends CustomHttpException {
  constructor(message: string, fields?: ErrorResponseDto['fields']) {
    super('ValidationFailed', message, HttpStatus.BAD_REQUEST, fields);
  }
}
