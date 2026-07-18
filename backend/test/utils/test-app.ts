import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import {
  PostgreSqlContainer,
  StartedPostgreSqlContainer,
} from '@testcontainers/postgresql';
import { DataSource } from 'typeorm';
import request from 'supertest';
import { AppModule } from '../../src/app.module';
import { HttpExceptionFilter } from '../../src/common/filters/http-exception.filter';
import { User } from '../../src/database/entities/user.entity';

export interface TestContext {
  app: INestApplication;
  container: StartedPostgreSqlContainer;
  reviewer: { email: string; password: string };
  token: string;
}

const reviewer = { email: 'reviewer@101digital.io', password: 'Password123!' };

export async function createTestContext(): Promise<TestContext> {
  const container = await new PostgreSqlContainer('postgres:17-alpine').start();

  const host = container.getHost();
  process.env.IGNORE_ENV_FILE = 'true';
  process.env.DB_HOST = host === 'localhost' ? '127.0.0.1' : host;
  process.env.DB_PORT = String(container.getPort());
  process.env.DB_USERNAME = container.getUsername();
  process.env.DB_PASSWORD = container.getPassword();
  process.env.DB_NAME = container.getDatabase();
  process.env.JWT_SECRET = 'test-secret';
  process.env.JWT_EXPIRES_IN = '3600';
  process.env.SEED_USER_EMAIL = reviewer.email;
  process.env.SEED_USER_PASSWORD = reviewer.password;

  const moduleRef = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();

  const app = moduleRef.createNestApplication();
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );
  app.useGlobalFilters(new HttpExceptionFilter());
  await app.init();

  const dataSource = app.get(DataSource);
  await dataSource.getRepository(User).save({
    email: reviewer.email,
    passwordHash: await bcrypt.hash(reviewer.password, 10),
    name: 'Reviewer',
  });

  const login = await request(app.getHttpServer())
    .post('/auth/login')
    .send(reviewer);

  return {
    app,
    container,
    reviewer,
    token: login.body.accessToken as string,
  };
}

export async function destroyTestContext(ctx: TestContext): Promise<void> {
  await ctx.app.close();
  await ctx.container.stop();
}
