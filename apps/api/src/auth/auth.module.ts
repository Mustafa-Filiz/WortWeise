import { Module } from '@nestjs/common';
import { UsersModule } from '../users/users.module.js';
import { AccountLinker } from './account-linker.js';
import { AuthController } from './auth.controller.js';
import { CredentialsService } from './credentials.service.js';
import { OidcController } from './oidc.controller.js';
import { PrismaAuthenticationStore } from './prisma-authentication.store.js';
import { SessionAuth } from './session-auth.provider.js';

@Module({
  imports: [UsersModule],
  controllers: [AuthController, OidcController],
  providers: [
    AccountLinker,
    CredentialsService,
    PrismaAuthenticationStore,
    SessionAuth,
  ],
})
export class AuthModule {}
