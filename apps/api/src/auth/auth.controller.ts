import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import { UnauthorizedException } from '../common/exceptions/index.js';
import {
  Authenticate,
  CurrentUser,
  Public,
  SignInService,
} from '@nestjs/authentication';
import { CredentialsService } from './credentials.service.js';
import { SignInDto, SignUpDto } from './auth.dto.js';
import { UsersRepository } from '../users/users.repository.js';

type AuthenticatedUser = NonNullable<
  Awaited<ReturnType<UsersRepository['findById']>>
>;

@Public()
@Controller('auth')
export class AuthController {
  constructor(
    private readonly credentials: CredentialsService,
    private readonly signInService: SignInService,
  ) {}

  @Get('me')
  @Authenticate()
  getCurrentUser(@CurrentUser() user: AuthenticatedUser) {
    return user;
  }

  @Post('sign-up')
  async signUp(@Body() body: SignUpDto) {
    const user = await this.credentials.register(body);
    await this.signInService.signIn(user.id, { method: 'password' });
    return user;
  }

  @Post('sign-in')
  @HttpCode(200)
  async signIn(@Body() body: SignInDto) {
    const user = await this.credentials.verify(body.email, body.password);

    if (!user) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    await this.signInService.signIn(user.id, { method: 'password' });
    return user;
  }

  @Post('sign-out')
  @HttpCode(204)
  async signOut() {
    await this.signInService.signOut();
  }
}
