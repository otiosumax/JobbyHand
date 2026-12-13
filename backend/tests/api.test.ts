import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildApp } from '../src/app';
import { pool } from '../src/db/client';

const app = buildApp();

beforeAll(async () => { await app.ready(); });
afterAll(async () => { await app.close(); await pool.end(); });

describe('контракт API', () => {
  it('категории отсортированы по name', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/categories' });
    expect(res.statusCode).toBe(200);
    const names = res.json().items.map((c: any) => c.name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'ru')));
  });

  it('список содержит все обязательные поля', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/listings' });
    const body = res.json();
    expect(res.statusCode).toBe(200);
    expect(body).toHaveProperty('generatedAt');
    expect(typeof body.total).toBe('number');
    if (body.items.length > 0) {
      const item = body.items[0];
      expect(typeof item.id).toBe('number');
      expect(item).toHaveProperty('categoryName');
      expect(item).toHaveProperty('city');
      expect(item).not.toHaveProperty('sourceUrl');
      expect(item).not.toHaveProperty('externalId');
    }
  });

  it('неверный limit → 400 invalid_parameter с field', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/listings?limit=999' });
    expect(res.statusCode).toBe(400);
    expect(res.json().error.code).toBe('invalid_parameter');
    expect(res.json().error.field).toBe('limit');
  });

  it('неизвестная категория → 400 field=category', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/listings?category=unknown-cat' });
    expect(res.statusCode).toBe(400);
    expect(res.json().error.field).toBe('category');
  });

  it('неизвестный город → 200 и пустой список', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/listings?city=nowhere-city' });
    expect(res.statusCode).toBe(200);
    expect(res.json().items).toEqual([]);
  });

  it('page за пределами total → 200, items=[], total тот же', async () => {
    const first = await app.inject({ method: 'GET', url: '/api/listings' });
    const far = await app.inject({ method: 'GET', url: '/api/listings?page=9999' });
    expect(far.statusCode).toBe(200);
    expect(far.json().items).toEqual([]);
    expect(far.json().total).toBe(first.json().total);
  });

  it('несуществующий id → 404 not_found', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/listings/99999999' });
    expect(res.statusCode).toBe(404);
    expect(res.json().error.code).toBe('not_found');
  });

  it('/go → 302, https Location, no-store', async () => {
    const list = await app.inject({ method: 'GET', url: '/api/listings?limit=1' });
    const id = list.json().items[0]?.id;
    if (!id) return;
    const res = await app.inject({ method: 'GET', url: `/api/listings/${id}/go` });
    expect(res.statusCode).toBe(302);
    expect(res.headers.location).toMatch(/^https:\/\//);
    expect(res.headers['cache-control']).toBe('no-store');
  });

  it('/go для несуществующего id → HTML 404', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/listings/99999999/go' });
    expect(res.statusCode).toBe(404);
    expect(res.headers['content-type']).toContain('text/html');
  });
});