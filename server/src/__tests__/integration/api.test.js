/**
 * Integration Tests for API Endpoints
 */

import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import request from 'supertest';
import app from '../../index.js';

describe('API Integration Tests', () => {
  beforeAll(async () => {
    // Setup test database if needed
  });

  afterAll(async () => {
    // Cleanup
  });

  describe('Health Check', () => {
    it('GET /health should return 200', async () => {
      const res = await request(app).get('/health');
      expect(res.statusCode).toBe(200);
      expect(res.body).toHaveProperty('status');
    });
  });

  describe('Auth Endpoints', () => {
    it('POST /api/auth/register should validate input', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ name: 'Test', email: 'invalid-email', password: '123' });
      
      expect(res.statusCode).toBe(400);
    });

    it('POST /api/auth/login should require email and password', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({});
      
      expect(res.statusCode).toBe(400);
    });
  });

  describe('Rate Limiting', () => {
    it('should limit requests to /api/auth/login', async () => {
      // Make 6 requests (limit is 5)
      for (let i = 0; i < 6; i++) {
        await request(app).post('/api/auth/login').send({
          email: 'test@test.com',
          password: 'password',
        });
      }
      
      const res = await request(app).post('/api/auth/login').send({
        email: 'test@test.com',
        password: 'password',
      });
      
      expect(res.statusCode).toBe(429);
    });
  });
});

