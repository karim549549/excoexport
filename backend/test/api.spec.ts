import bundle from '@bundle-builder/shared/bundle.json';
import { CatalogSchema } from '@bundle-builder/shared/catalog';
import { PGlite } from '@electric-sql/pglite';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { Pool } from 'pg';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { CatalogService } from '../src/catalog/catalog.service';
import { DATABASE } from '../src/database/database';
import * as tables from '../src/database/tables';
import { setupApiDocs } from '../src/swagger/api-docs';

const catalog = CatalogSchema.parse(bundle);
const { initialState } = catalog;

let app: INestApplication;
let database: ReturnType<typeof drizzle<typeof tables>>;
const api = () => request(app.getHttpServer());

beforeAll(async () => {
  process.env.DATABASE_URL = 'postgres://unused';
  const { AppModule } = await import('../src/app.module');
  const client = new PGlite();
  database = drizzle(client, { schema: tables });
  await migrate(database, { migrationsFolder: 'drizzle' });
  const module = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(Pool)
    .useValue({ end: () => client.close() })
    .overrideProvider(DATABASE)
    .useValue(database)
    .compile();
  app = module.createNestApplication();
  app.enableShutdownHooks();
  setupApiDocs(app);
  await app.init();
});
afterAll(() => app.close());

describe('catalog', () => {
  it('says so when nothing is loaded', async () => {
    const { body } = await api().get('/catalog').expect(503);
    expect(body.errorCode).toBe('CatalogNotReady');
  });

  it('returns exactly what was imported, also after a second import', async () => {
    await app.get(CatalogService).importCatalog(catalog);
    await app.get(CatalogService).importCatalog(catalog);
    const { body } = await api().get('/catalog').expect(200);
    expect(body).toEqual(catalog);
  });
});

describe('saved bundles', () => {
  it('saves, opens and replaces a system', async () => {
    const { body: saved } = await api()
      .post('/saved-bundles')
      .send(initialState)
      .expect(201);
    expect(saved.state).toEqual(initialState);

    const state = { ...initialState, openStepId: null };
    await api().put(`/saved-bundles/${saved.id}`).send(state).expect(200);
    const { body } = await api().get(`/saved-bundles/${saved.id}`).expect(200);
    expect(body).toEqual({ id: saved.id, state });
  });

  it('answers 404 for an unknown id and 400 for a wrong one', async () => {
    await api()
      .get('/saved-bundles/7b1d4f0e-3f0b-4a43-9d6e-0f1a2b3c4d5e')
      .expect(404);
    const { body } = await api().get('/saved-bundles/nope').expect(400);
    expect(body.errorCode).toBe('ValidationFailed');
  });
});

describe('checkout', () => {
  it('prices the order like the page and stores it', async () => {
    const { body } = await api()
      .post('/orders')
      .send({ quantities: initialState.quantities, total: 1 })
      .expect(201);
    expect(body).toMatchObject({ total: 18789, savings: 5092 });
    expect(body.lines[1]).toEqual({
      name: 'Wyze Cam Pan v3',
      quantity: 2,
      total: 4798,
    });
    expect(await database.select().from(tables.orderLines)).toHaveLength(6);
  });

  it.each([
    ['an unknown product', { gone: 1 }, 'quantities.gone'],
    ['more hubs than allowed', { 'sense-hub': 2 }, 'quantities.sense-hub'],
    ['a missing required hub', { 'sense-hub': 0 }, 'quantities.sense-hub'],
    ['half a camera', { 'cam-v4:white': 0.5 }, 'quantities.cam-v4:white'],
  ])('refuses %s', async (_, change, field) => {
    const quantities = { ...initialState.quantities, ...change };
    const { body } = await api()
      .post('/orders')
      .send({ quantities })
      .expect(400);
    expect(body.fields[0].field).toBe(field);
  });
});

describe('service', () => {
  it('is healthy and documents every route with its schemas', async () => {
    await api().get('/health').expect(200, { status: 'ok' });
    const { body } = await api().get('/api-doc-json').expect(200);
    expect(Object.keys(body.paths).sort()).toEqual([
      '/catalog',
      '/health',
      '/orders',
      '/saved-bundles',
      '/saved-bundles/{id}',
    ]);
    expect(
      body.paths['/orders'].post.requestBody.content['application/json'].schema,
    ).toBeDefined();
    expect(
      body.paths['/orders'].post.responses['201'].content['application/json']
        .schema,
    ).toBeDefined();
  });

  it('answers a missing route in the shared error shape', async () => {
    const { body } = await api().get('/nothing').expect(404);
    expect(body).toMatchObject({ statusCode: 404, errorCode: 'NotFound' });
  });
});
