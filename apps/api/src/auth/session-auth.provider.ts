import { Injectable } from '@nestjs/common';
import {
  AuthenticationRegistry,
  SessionCookieProvider,
  type SessionRecord,
} from '@nestjs/authentication';
import { UsersRepository } from '../users/users.repository.js';

type WortWeiseUser = NonNullable<
  Awaited<ReturnType<UsersRepository['findById']>>
>;

@Injectable()
export class SessionAuth extends SessionCookieProvider<WortWeiseUser> {
  constructor(
    private readonly users: UsersRepository,
    registry: AuthenticationRegistry,
  ) {
    super();
    registry.registerProvider(this);
  }

  validate(session: SessionRecord) {
    return this.users.findById(session.userId);
  }
}
