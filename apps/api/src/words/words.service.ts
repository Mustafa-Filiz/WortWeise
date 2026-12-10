import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service.js';
import { normalizeWord } from '@wortweise/utils/words/normalize-word';
import type { SearchWordsQueryDto } from './dto/search-words-query.dto.js';

@Injectable()
export class WordsService {
  constructor(private readonly prisma: PrismaService) {}

  search(query: SearchWordsQueryDto) {
    const normalizedQuery = normalizeWord(query.q);

    return this.prisma.word.findMany({
      where: {
        language: query.language,
        OR: [
          {
            normalizedLemma: {
              contains: normalizedQuery,
            },
          },
          {
            translations: {
              some: {
                language: query.translationLanguage,
                translation: {
                  contains: query.q,
                  mode: 'insensitive',
                },
              },
            },
          },
        ],
      },
      select: {
        id: true,
        lemma: true,
        language: true,
        partOfSpeech: true,
        article: true,
        pluralForm: true,
        translations: {
          where: {
            language: query.translationLanguage,
          },
          select: {
            language: true,
            translation: true,
          },
        },
        definitions: {
          where: {
            language: query.translationLanguage,
          },
          select: {
            language: true,
            definition: true,
            sourceType: true,
          },
          take: 3,
        },
      },
      orderBy: {
        normalizedLemma: 'asc',
      },
      take: 20,
    });
  }
}
