import { HttpStatus } from '@nestjs/common';
import { CustomHttpException } from '../../common/exceptions/custom-http.exception';

export class SavedBundleNotFoundException extends CustomHttpException {
  constructor() {
    super(
      'SavedBundleNotFound',
      'This saved system does not exist',
      HttpStatus.NOT_FOUND,
    );
  }
}
