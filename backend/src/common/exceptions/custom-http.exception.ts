import { HttpException, HttpStatus } from '@nestjs/common';
import type { ErrorResponseDto } from '../dto/error-response.dto';

/** Base of every error the API answers with. The message reaches the caller. */
export abstract class CustomHttpException extends HttpException {
  constructor(
    readonly errorCode: string,
    message: string,
    status: HttpStatus,
    readonly fields?: ErrorResponseDto['fields'],
  ) {
    super(message, status);
  }
}
