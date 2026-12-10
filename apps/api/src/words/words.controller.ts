import { Controller, Get, Query } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { SearchWordsQueryDto } from './dto/search-words-query.dto.js';
import { WordsService } from './words.service.js';

@Controller('words')
export class WordsController {
  constructor(private readonly wordsService: WordsService) {}

  @Public()
  @Get('search')
  search(@Query() query: SearchWordsQueryDto) {
    return this.wordsService.search(query);
  }
}
