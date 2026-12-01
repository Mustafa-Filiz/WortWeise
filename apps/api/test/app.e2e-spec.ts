import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import type { App } from 'supertest/types.js';
import request from 'supertest';
import { vi } from 'vitest';
import { AppModule } from '../src/app.module.js';
import { PrismaService } from '../src/database/prisma.service.js';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;
  let prismaMock: {
    $queryRaw: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    prismaMock = {
      $queryRaw: vi.fn().mockResolvedValue(1),
    };

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(prismaMock)
      .compile();

    app = moduleFixture.createNestApplication();

    app.setGlobalPrefix('api');

    await app.init();
  });

  describe('GET /api', () => {
    it('should return Hello World!', () => {
      return request(app.getHttpServer())
        .get('/api')
        .expect(200)
        .expect('Hello World!');
    });
  });

  describe('GET /api/health', () => {
    it('should return a healthy status', () => {
      return request(app.getHttpServer())
        .get('/api/health')
        .expect(200)
        .expect((response) => {
          expect(response.body.status).toBe('ok');
          expect(response.body.checks).toEqual({
            api: 'ok',
            database: 'ok',
          });
          expect(response.body.timestamp).toBeDefined();
        });
    });

    it('should return 503 when database is unavailable', () => {
      prismaMock.$queryRaw.mockRejectedValueOnce(
        new Error('Database connection failed'),
      );

      return request(app.getHttpServer())
        .get('/api/health')
        .expect(503)
        .expect((response) => {
          expect(response.body.success).toBe(false);
          expect(response.body.error.code).toBe('SERVICE_UNAVAILABLE');
        });
    });
  });

  describe('GET /api/health/live', () => {
    it('should return a healthy status without checking database', () => {
      return request(app.getHttpServer())
        .get('/api/health/live')
        .expect(200)
        .expect((response) => {
          expect(response.body.status).toBe('ok');
          expect(response.body.checks).toEqual({
            api: 'ok',
          });
          expect(response.body.uptime).toBeGreaterThanOrEqual(0);
          expect(prismaMock.$queryRaw).not.toHaveBeenCalled();
        });
    });
  });

  describe('GET /api/health/ready', () => {
    it('should return a healthy status when database is available', () => {
      return request(app.getHttpServer())
        .get('/api/health/ready')
        .expect(200)
        .expect((response) => {
          expect(response.body.status).toBe('ok');
          expect(response.body.checks).toEqual({
            database: 'ok',
          });
          expect(prismaMock.$queryRaw).toHaveBeenCalledTimes(1);
        });
    });

    it('should return 503 when database is unavailable', () => {
      prismaMock.$queryRaw.mockRejectedValueOnce(
        new Error('Database connection failed'),
      );

      return request(app.getHttpServer())
        .get('/api/health/ready')
        .expect(503)
        .expect((response) => {
          expect(response.body.success).toBe(false);
          expect(response.body.error.code).toBe('SERVICE_UNAVAILABLE');
        });
    });
  });

  afterEach(async () => {
    await app.close();
  });
});
