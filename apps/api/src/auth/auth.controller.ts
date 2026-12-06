import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { UnauthorizedException } from '../common/exceptions/index.js';
import { Public, SignInService } from '@nestjs/authentication';
import { CredentialsService } from './credentials.service.js';
import { SignInDto, SignUpDto } from './auth.dto.js';

@Public()
@Controller('auth')
export class AuthController {
  constructor(
    private readonly credentials: CredentialsService,
    private readonly signInService: SignInService,
  ) {}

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
