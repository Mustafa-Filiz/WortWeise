import { Injectable } from '@nestjs/common';
import { ConflictException } from '../common/exceptions/index.js';
import { PasswordHasher } from '@nestjs/authentication';
import { UsersRepository } from '../users/users.repository.js';

@Injectable()
export class CredentialsService {
  constructor(
    private readonly users: UsersRepository,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  async register(input: {
    email: string;
    password: string;
    displayName?: string;
  }) {
    const existing = await this.users.findByEmail(input.email);

    if (existing) {
      throw new ConflictException('Email is already registered.');
    }

    const passwordHash = await this.passwordHasher.hash(input.password);

    try {
      return await this.users.createWithPassword({
        email: input.email,
        passwordHash,
        displayName: input.displayName,
      });
    } catch (error) {
      if (
        error &&
        typeof error === 'object' &&
        'code' in error &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Email is already registered.');
      }

      throw error;
    }
  }

  async verify(email: string, password: string) {
    const found = await this.users.findCredentialsByEmail(email);

    const valid = await this.passwordHasher.verify(
      password,
      found?.passwordHash,
    );

    if (!valid || !found?.passwordHash) {
      return null;
    }

    if (this.passwordHasher.needsRehash(found.passwordHash)) {
      const replacementHash = await this.passwordHasher.hash(password);
      await this.users.updatePasswordHash(found.id, replacementHash);
    }

    const { passwordHash: _passwordHash, ...safeUser } = found;
    return safeUser;
  }
}
