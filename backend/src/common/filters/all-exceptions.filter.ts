import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  Logger,
} from '@nestjs/common';
import type { Response } from 'express';
import type { ErrorResponseDto } from '../dto/error-response.dto';
import { CustomHttpException } from '../exceptions/custom-http.exception';

/** Gives every error the same body. Unexpected ones are logged and answered without details. */
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const body = this.toBody(exception);
    host
      .switchToHttp()
      .getResponse<Response>()
      .status(body.statusCode)
      .json(body);
  }

  private toBody(exception: unknown): ErrorResponseDto {
    if (exception instanceof CustomHttpException) {
      const { message, errorCode, fields } = exception;
      return { statusCode: exception.getStatus(), message, errorCode, fields };
    }
    if (exception instanceof HttpException && exception.getStatus() < 500) {
      return {
        statusCode: exception.getStatus(),
        message: exception.message,
        errorCode: exception.name.replace(/Exception$/, ''),
      };
    }
    this.logger.error('Unhandled exception', exception);
    return {
      statusCode: 500,
      message: 'Internal server error',
      errorCode: 'InternalServerError',
    };
  }
}
