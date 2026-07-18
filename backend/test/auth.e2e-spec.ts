import request from 'supertest';
import {
  createTestContext,
  destroyTestContext,
  TestContext,
} from './utils/test-app';

describe('Auth (e2e)', () => {
  let ctx: TestContext;

  beforeAll(async () => {
    ctx = await createTestContext();
  }, 120_000);

  afterAll(async () => {
    await destroyTestContext(ctx);
  });

  it('logs in with valid credentials and returns a token, expiry and user', async () => {
    const response = await request(ctx.app.getHttpServer())
      .post('/auth/login')
      .send(ctx.demoUser)
      .expect(200);

    expect(response.body).toMatchObject({
      expiresIn: 3600,
      user: { email: ctx.demoUser.email },
    });
    expect(typeof response.body.accessToken).toBe('string');
  });

  it('rejects invalid credentials with 401', async () => {
    const response = await request(ctx.app.getHttpServer())
      .post('/auth/login')
      .send({ email: ctx.demoUser.email, password: 'wrong-password' })
      .expect(401);

    expect(response.body.message).toBe('Invalid email or password');
  });

  it('rejects malformed login input with a structured 400', async () => {
    const response = await request(ctx.app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'not-an-email', password: '' })
      .expect(400);

    expect(response.body).toMatchObject({
      statusCode: 400,
      error: 'Bad Request',
    });
    expect(response.body.message).toEqual(
      expect.arrayContaining([expect.stringContaining('email')]),
    );
  });

  it('blocks access to protected routes without a token', async () => {
    await request(ctx.app.getHttpServer()).get('/invoices').expect(401);
  });

  it('returns the current user for a valid token', async () => {
    const response = await request(ctx.app.getHttpServer())
      .get('/auth/me')
      .set('Authorization', `Bearer ${ctx.token}`)
      .expect(200);

    expect(response.body).toMatchObject({ email: ctx.demoUser.email });
    expect(typeof response.body.id).toBe('string');
  });
});
