import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service.js';
import {
  ConflictException,
  ResourceNotFoundException,
} from '../common/exceptions/index.js';

@Injectable()
export class UserWordsService {
  constructor(private readonly prisma: PrismaService) {}

  list(userId: string) {
    return this.prisma.userWord.findMany({
      where: { userId },
      select: {
        id: true,
        status: true,
        addedAt: true,
        nextReviewAt: true,
        word: {
          select: {
            id: true,
            lemma: true,
            language: true,
            partOfSpeech: true,
            article: true,
            pluralForm: true,
            translations: {
              select: {
                language: true,
                translation: true,
              },
            },
          },
        },
      },
      orderBy: { addedAt: 'desc' },
    });
  }

  async add(userId: string, wordId: string) {
    const word = await this.prisma.word.findUnique({
      where: { id: wordId },
      select: { id: true },
    });

    if (!word) {
      throw new ResourceNotFoundException('Word');
    }

    const existing = await this.prisma.userWord.findUnique({
      where: {
        userId_wordId: { userId, wordId },
      },
      select: { id: true },
    });

    if (existing) {
      throw new ConflictException('This word is already in your vocabulary.');
    }

    try {
      return await this.prisma.userWord.create({
        data: { userId, wordId },
        select: {
          id: true,
          status: true,
          addedAt: true,
          word: {
            select: {
              id: true,
              lemma: true,
              language: true,
              partOfSpeech: true,
              article: true,
              pluralForm: true,
              translations: {
                select: {
                  language: true,
                  translation: true,
                },
              },
            },
          },
        },
      });
    } catch (error) {
      // The unique constraint also protects against two simultaneous requests.
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('This word is already in your vocabulary.');
      }

      throw error;
    }
  }

  async remove(userId: string, userWordId: string) {
    const result = await this.prisma.userWord.deleteMany({
      where: { id: userWordId, userId },
    });

    if (result.count === 0) {
      throw new ResourceNotFoundException('Vocabulary word');
    }
  }
}
