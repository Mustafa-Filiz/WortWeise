import { Injectable } from '@nestjs/common';
import {
  AuthenticationStorage,
  type OidcStateStore,
  type OidcTransaction,
  type SessionRecord,
  type SessionStore,
} from '@nestjs/authentication';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../database/prisma.service.js';

type OidcLoginRow = {
  state: string;
  provider: string;
  codeVerifier: string;
  nonce: string | null;
  redirectTo: string | null;
  linkUserId: string | null;
  linkSessionId: string | null;
  createdAt: Date;
  expiresAt: Date;
};

@Injectable()
export class PrismaAuthenticationStore implements SessionStore, OidcStateStore {
  constructor(
    private readonly prisma: PrismaService,
    storage: AuthenticationStorage,
  ) {
    storage.registerSource({
      sessions: this,
      oidcStates: this,
    });
  }

  async getSession(id: string): Promise<SessionRecord | undefined> {
    const row = await this.prisma.authSession.findUnique({ where: { id } });

    if (!row) {
      return undefined;
    }

    return {
      id: row.id,
      userId: row.userId,
      createdAt: row.createdAt,
      expiresAt: row.expiresAt,
      lastActiveAt: row.lastActiveAt,
      ...(row.mfa === 'pending' || row.mfa === 'verified'
        ? { mfa: row.mfa }
        : {}),
      ...(row.metadata &&
      typeof row.metadata === 'object' &&
      !Array.isArray(row.metadata)
        ? { metadata: row.metadata as Record<string, unknown> }
        : {}),
    };
  }

  async createSession(record: SessionRecord): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      await tx.authSession.create({
        data: {
          id: record.id,
          userId: record.userId,
          createdAt: record.createdAt,
          expiresAt: record.expiresAt,
          lastActiveAt: record.lastActiveAt,
          mfa: record.mfa ?? null,
          metadata: record.metadata
            ? (record.metadata as Prisma.InputJsonValue)
            : Prisma.DbNull,
        },
      });

      await tx.authSession.deleteMany({
        where: { expiresAt: { lte: record.createdAt } },
      });
    });
  }

  async touchSession(id: string, lastActiveAt: Date): Promise<void> {
    await this.prisma.authSession.updateMany({
      where: {
        id,
        lastActiveAt: { lt: lastActiveAt },
      },
      data: { lastActiveAt },
    });
  }

  async deleteSession(id: string): Promise<boolean> {
    const result = await this.prisma.authSession.deleteMany({
      where: { id },
    });

    return result.count > 0;
  }

  async listUserSessions(userId: string): Promise<SessionRecord[]> {
    const rows = await this.prisma.authSession.findMany({
      where: { userId },
    });

    return rows.map((row) => ({
      id: row.id,
      userId: row.userId,
      createdAt: row.createdAt,
      expiresAt: row.expiresAt,
      lastActiveAt: row.lastActiveAt,
      ...(row.mfa === 'pending' || row.mfa === 'verified'
        ? { mfa: row.mfa }
        : {}),
      ...(row.metadata &&
      typeof row.metadata === 'object' &&
      !Array.isArray(row.metadata)
        ? { metadata: row.metadata as Record<string, unknown> }
        : {}),
    }));
  }

  async deleteUserSessions(userId: string): Promise<void> {
    await this.prisma.authSession.deleteMany({
      where: { userId },
    });
  }

  async saveOidcState(login: OidcTransaction): Promise<void> {
    const { link, ...transaction } = login;

    await this.prisma.$transaction(async (tx) => {
      // Aynı anda gelen Google girişlerini sıraya koyup tabloyu sınırlı tutar.
      await tx.$queryRaw`SELECT pg_advisory_xact_lock(823713209)`;

      await tx.authOidcLogin.create({
        data: {
          ...transaction,
          nonce: transaction.nonce ?? null,
          redirectTo: transaction.redirectTo ?? null,
          linkUserId: link?.userId ?? null,
          linkSessionId: link?.sessionId ?? null,
        },
      });

      await tx.authOidcLogin.deleteMany({
        where: { expiresAt: { lte: transaction.createdAt } },
      });

      const limit = 100_000;
      const count = await tx.authOidcLogin.count();

      if (count > limit) {
        const oldest = await tx.authOidcLogin.findMany({
          orderBy: { expiresAt: 'asc' },
          take: count - limit,
          select: { state: true },
        });

        await tx.authOidcLogin.deleteMany({
          where: { state: { in: oldest.map((row) => row.state) } },
        });
      }
    });
  }

  async consumeOidcState(state: string): Promise<OidcTransaction | undefined> {
    const rows = await this.prisma.$queryRaw<OidcLoginRow[]>`
      DELETE FROM "auth_oidc_logins"
      WHERE "state" = ${state}
      RETURNING
        "state",
        "provider",
        "code_verifier" AS "codeVerifier",
        "nonce",
        "redirect_to" AS "redirectTo",
        "link_user_id" AS "linkUserId",
        "link_session_id" AS "linkSessionId",
        "created_at" AS "createdAt",
        "expires_at" AS "expiresAt"
    `;

    const row = rows[0];

    if (!row) {
      return undefined;
    }

    return {
      state: row.state,
      provider: row.provider,
      codeVerifier: row.codeVerifier,
      createdAt: row.createdAt,
      expiresAt: row.expiresAt,
      ...(row.nonce ? { nonce: row.nonce } : {}),
      ...(row.redirectTo ? { redirectTo: row.redirectTo } : {}),
      ...(row.linkUserId && row.linkSessionId
        ? {
            link: {
              userId: row.linkUserId,
              sessionId: row.linkSessionId,
            },
          }
        : {}),
    };
  }
}
