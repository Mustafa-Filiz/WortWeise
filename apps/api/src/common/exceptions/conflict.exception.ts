import { HttpStatus } from '@nestjs/common';
import { ERROR_CODES } from '../constants/error-codes.js';
import { AppException } from './app.exception.js';

export class ConflictException extends AppException {
  constructor(message = 'The request conflicts with the current state.') {
    super(ERROR_CODES.CONFLICT, message, HttpStatus.CONFLICT);
  }
}
