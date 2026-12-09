import { Module } from '@nestjs/common';
import { UserWordsController } from './user-words.controller.js';
import { UserWordsService } from './user-words.service.js';

@Module({
  controllers: [UserWordsController],
  providers: [UserWordsService],
})
export class UserWordsModule {}
