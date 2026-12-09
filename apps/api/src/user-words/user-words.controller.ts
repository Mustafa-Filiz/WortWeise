import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { Authenticate, CurrentUser } from '@nestjs/authentication';
import { UsersRepository } from '../users/users.repository.js';
import { AddUserWordDto } from './dto/add-user-word.dto.js';
import { UserWordsService } from './user-words.service.js';

type AuthenticatedUser = NonNullable<
  Awaited<ReturnType<UsersRepository['findById']>>
>;

@Authenticate()
@Controller('user-words')
export class UserWordsController {
  constructor(private readonly userWords: UserWordsService) {}

  @Get()
  list(@CurrentUser() user: AuthenticatedUser) {
    return this.userWords.list(user.id);
  }

  @Post()
  add(@CurrentUser() user: AuthenticatedUser, @Body() body: AddUserWordDto) {
    return this.userWords.add(user.id, body.wordId);
  }

  @Delete(':id')
  remove(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.userWords.remove(user.id, id);
  }
}
