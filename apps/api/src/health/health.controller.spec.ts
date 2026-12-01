import { ServiceUnavailableException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service.js';
import { HealthController } from './health.controller.js';
import { vi } from 'vitest';

describe('HealthController', () => {
  let healthController: HealthController;
  let prismaService: {
    $queryRaw: ReturnType<typeof vi.fn>;
  };

  beforeEach(() => {
    prismaService = {
      $queryRaw: vi.fn().mockResolvedValue(1),
    };

    healthController = new HealthController(
      prismaService as unknown as PrismaService,
    );
  });

  describe('check', () => {
    it('should return a healthy status', async () => {
      const result = await healthController.check();

      expect(result.status).toBe('ok');
      expect(result.checks).toEqual({
        api: 'ok',
        database: 'ok',
      });
    });

    it('should return a valid ISO timestamp', async () => {
      const result = await healthController.check();

      expect(new Date(result.timestamp).toISOString()).toBe(result.timestamp);
    });

    it('should check database connectivity', async () => {
      await healthController.check();

      expect(prismaService.$queryRaw).toHaveBeenCalledTimes(1);
    });

    it('should throw ServiceUnavailableException when database is unavailable', async () => {
      prismaService.$queryRaw.mockRejectedValue(
        new Error('Database connection failed'),
      );

      await expect(healthController.check()).rejects.toBeInstanceOf(
        ServiceUnavailableException,
      );
    });
  });

  describe('live', () => {
    it('should return a healthy status', () => {
      const result = healthController.live();

      expect(result.status).toBe('ok');
      expect(result.checks).toEqual({
        api: 'ok',
      });
    });

    it('should return a non-negative uptime', () => {
      const result = healthController.live();

      expect(result.uptime).toBeGreaterThanOrEqual(0);
    });

    it('should return a valid ISO timestamp', () => {
      const result = healthController.live();

      expect(new Date(result.timestamp).toISOString()).toBe(result.timestamp);
    });

    it('should not check database connectivity', () => {
      healthController.live();

      expect(prismaService.$queryRaw).not.toHaveBeenCalled();
    });

    it('should remain healthy when database is unavailable', () => {
      prismaService.$queryRaw.mockRejectedValue(
        new Error('Database connection failed'),
      );

      const result = healthController.live();

      expect(result.status).toBe('ok');
    });
  });

  describe('ready', () => {
    it('should return a healthy status when database is available', async () => {
      const result = await healthController.ready();

      expect(result.status).toBe('ok');
      expect(result.checks).toEqual({
        database: 'ok',
      });
    });

    it('should check database connectivity', async () => {
      await healthController.ready();

      expect(prismaService.$queryRaw).toHaveBeenCalledTimes(1);
    });

    it('should return a valid ISO timestamp', async () => {
      const result = await healthController.ready();

      expect(new Date(result.timestamp).toISOString()).toBe(result.timestamp);
    });

    it('should throw ServiceUnavailableException when database is unavailable', async () => {
      prismaService.$queryRaw.mockRejectedValue(
        new Error('Database connection failed'),
      );

      await expect(healthController.ready()).rejects.toBeInstanceOf(
        ServiceUnavailableException,
      );
    });

    it('should return HTTP 503 when database is unavailable', async () => {
      prismaService.$queryRaw.mockRejectedValue(
        new Error('Database connection failed'),
      );

      try {
        await healthController.ready();
        fail('Expected ServiceUnavailableException to be thrown');
      } catch (error) {
        expect(error).toBeInstanceOf(ServiceUnavailableException);
        expect((error as ServiceUnavailableException).getStatus()).toBe(503);
      }
    });
  });
});
