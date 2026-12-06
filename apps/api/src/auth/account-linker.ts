import { Injectable } from '@nestjs/common';
import {
  ConflictException,
  ForbiddenException,
} from '../common/exceptions/index.js';
import {
  AuthenticationRegistry,
  OidcAccountResolver,
  type OAuthTokens,
  type OidcProfile,
  type OidcResolveContext,
} from '@nestjs/authentication';
import { UsersRepository } from '../users/users.repository.js';

@Injectable()
export class AccountLinker extends OidcAccountResolver {
  constructor(
    private readonly users: UsersRepository,
    registry: AuthenticationRegistry,
  ) {
    super();
    registry.registerHandler('oidc', this);
  }

  async resolveUser(
    profile: OidcProfile,
    _tokens: OAuthTokens,
    { linkTo }: OidcResolveContext,
  ) {
    const linked = await this.users.findByIdentity(
      profile.provider,
      profile.subject,
    );

    if (linkTo) {
      if (linked && linked.id !== linkTo.id) {
        throw new ConflictException(
          'This Google account belongs to another user.',
        );
      }

      return (
        linked ??
        this.users.linkIdentity(linkTo.id, profile.provider, profile.subject)
      );
    }

    if (linked) {
      return linked;
    }

    if (!profile.email || !profile.emailVerified) {
      return null;
    }

    const existingEmail = await this.users.findByEmail(profile.email);

    if (existingEmail) {
      throw new ForbiddenException(
        'Sign in with your password first, then connect Google from your account.',
      );
    }

    return this.users.createFromGoogle({
      email: profile.email,
      displayName: profile.name,
      provider: profile.provider,
      subject: profile.subject,
    });
  }
}
