import request from 'supertest';
import { createApp } from '../../src/server';

describe('Files API', () => {
  const app = createApp();

  describe('POST /api/files', () => {
    it('should validate file creation request', async () => {
      const response = await request(app)
        .post('/api/files')
        .send({
          // Missing required fields
          path: 'test.gd',
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe('VALIDATION_ERROR');
    });

    it('should reject invalid paths', async () => {
      const response = await request(app)
        .post('/api/files')
        .send({
          path: '../../../etc/passwd',
          content: 'malicious',
          type: 'script',
        });

      expect(response.status).toBeGreaterThanOrEqual(400);
    });
  });

  describe('PUT /api/files/:path', () => {
    it('should validate file update request', async () => {
      const response = await request(app)
        .put('/api/files/test.gd')
        .send({
          // Missing content
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('POST /api/files/:path/move', () => {
    it('should validate move request', async () => {
      const response = await request(app)
        .post('/api/files/old.gd/move')
        .send({
          // Missing newPath
        });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });
});

