import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthenticationModule, google } from '@nestjs/authentication';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { HealthModule } from './health/health.module.js';
import { APP_FILTER } from '@nestjs/core';
import { GlobalExceptionFilter } from './common/filters/global-exception.filter.js';
import { AppLogger } from './common/logger/app-logger.service.js';
import { getEnvFilePath, validateEnv } from './config/env.validation.js';
import { PrismaModule } from './database/prisma.module.js';
import { WordsModule } from './words/words.module.js';
import type { Environment } from './config/env.validation.js';
import { AuthModule } from './auth/auth.module.js';
import { UserWordsModule } from './user-words/user-words.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      envFilePath: getEnvFilePath(process.env.NODE_ENV),
      validate: validateEnv,
    }),
    AuthenticationModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Environment, true>) => ({
        session: {
          absoluteTtl: '14d',
          idleTtl: '3d',
          trustedOrigins: [config.get('CORS_ORIGIN', { infer: true })],
        },
        oidc: {
          callbackUrl: `${config.get('APP_URL', { infer: true })}/api/auth/oidc/:provider/callback`,
          redirectAfterLogin: new URL(
            '/dashboard',
            config.get('CORS_ORIGIN', { infer: true }),
          ).toString(),
          providers: {
            google: google({
              clientId: config.get('GOOGLE_CLIENT_ID', { infer: true }),
              clientSecret: config.get('GOOGLE_CLIENT_SECRET', { infer: true }),
            }),
          },
        },
      }),
    }),
    HealthModule,
    PrismaModule,
    WordsModule,
    AuthModule,
    UserWordsModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    AppLogger,
    {
      provide: APP_FILTER,
      useClass: GlobalExceptionFilter,
    },
  ],
})
export class AppModule {}
