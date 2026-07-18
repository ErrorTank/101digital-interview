process.env.IGNORE_ENV_FILE = 'true';
process.env.NODE_ENV = 'test';
process.env.DB_HOST = process.env.DB_HOST ?? '127.0.0.1';
process.env.DB_PORT = process.env.DB_PORT ?? '5432';
process.env.DB_USERNAME = process.env.DB_USERNAME ?? 'test';
process.env.DB_PASSWORD = process.env.DB_PASSWORD ?? 'test';
process.env.DB_NAME = process.env.DB_NAME ?? 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET ?? 'test-secret';
process.env.JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN ?? '3600';
process.env.SEED_USER_EMAIL =
  process.env.SEED_USER_EMAIL ?? 'reviewer@101digital.io';
process.env.SEED_USER_PASSWORD =
  process.env.SEED_USER_PASSWORD ?? 'Password123!';
