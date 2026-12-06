import { Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service.js';

@Injectable()
export class UsersRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findCredentialsByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: {
        email: this.normalizeEmail(email),
      },
      select: {
        id: true,
        email: true,
        passwordHash: true,
        displayName: true,
        nativeLanguage: true,
      },
    });
  }

  async findById(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        displayName: true,
        nativeLanguage: true,
      },
    });
  }

  async createWithPassword(input: {
    email: string;
    passwordHash: string;
    displayName?: string;
  }) {
    return this.prisma.user.create({
      data: {
        email: this.normalizeEmail(input.email),
        passwordHash: input.passwordHash,
        displayName: input.displayName,
        settings: {
          create: {},
        },
      },
      select: {
        id: true,
        email: true,
        displayName: true,
        nativeLanguage: true,
      },
    });
  }

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: {
        email: this.normalizeEmail(email),
      },
      select: {
        id: true,
        email: true,
        displayName: true,
        nativeLanguage: true,
      },
    });
  }

  async findByIdentity(provider: string, subject: string) {
    const identity = await this.prisma.userIdentity.findUnique({
      where: {
        provider_subject: { provider, subject },
      },
      select: {
        userId: true,
      },
    });

    return identity ? this.findById(identity.userId) : null;
  }

  async linkIdentity(userId: string, provider: string, subject: string) {
    await this.prisma.userIdentity.create({
      data: {
        userId,
        provider,
        subject,
      },
    });

    return this.findById(userId);
  }

  async createFromGoogle(input: {
    email: string;
    displayName?: string;
    provider: string;
    subject: string;
  }) {
    return this.prisma.user.create({
      data: {
        email: this.normalizeEmail(input.email),
        displayName: input.displayName,
        passwordHash: null,
        settings: {
          create: {},
        },
        identities: {
          create: {
            provider: input.provider,
            subject: input.subject,
          },
        },
      },
      select: {
        id: true,
        email: true,
        displayName: true,
        nativeLanguage: true,
      },
    });
  }

  async updatePasswordHash(userId: string, passwordHash: string) {
    await this.prisma.user.update({
      where: { id: userId },
      data: { passwordHash },
    });
  }

  private normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
  }
}
