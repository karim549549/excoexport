import { HttpStatus } from '@nestjs/common';
import { CustomHttpException } from '../../common/exceptions/custom-http.exception';

export class CatalogNotReadyException extends CustomHttpException {
  constructor() {
    super(
      'CatalogNotReady',
      'The catalog is empty, load it with npm run db:seed',
      HttpStatus.SERVICE_UNAVAILABLE,
    );
  }
}
