import request from 'supertest';
import { createApp } from '../../src/server';

describe('API Health Check', () => {
  const app = createApp();

  it('should return health status', async () => {
    const response = await request(app).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      success: true,
      message: 'Server is running',
    });
  });

  it('should return 404 for non-existent routes', async () => {
    const response = await request(app).get('/api/nonexistent');

    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
  });

  it('should return API information at root', async () => {
    const response = await request(app).get('/');

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      success: true,
      message: 'Godot File Manager API',
      version: '1.0.0',
    });
    expect(response.body.endpoints).toBeDefined();
  });
});

