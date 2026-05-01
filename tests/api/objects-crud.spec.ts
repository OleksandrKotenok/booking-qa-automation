import { test, expect } from '@playwright/test';

const PATH = '/objects';

test.describe('Objects CRUD', () => {

  test('GET list of objects returns array', async ({ request }) => {
    const res = await request.get(PATH);

    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(Array.isArray(body)).toBe(true);
    expect(body.length).toBeGreaterThanOrEqual(1);
  });

  test('GET non-existent object returns 404', async ({ request }) => {
    const res = await request.get(`${PATH}/nonexistent-id-xyz`);

    expect(res.status()).toBe(404);
    const body = await res.json();
    expect(body.error).toMatch(/not found/i);
  });

  test('POST creates a new object', async ({ request }) => {
    const payload = { name: 'Test Laptop QA', data: { year: 2026, price: 1999.99, cpu: 'M-test' } };
    const res = await request.post(PATH, { data: payload });

    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.id).toBeTruthy();
    expect(body.name).toBe('Test Laptop QA');
    expect(body.createdAt).not.toBeNull();

    await request.delete(`${PATH}/${body.id}`);
  });

  test('POST + GET returns the same object', async ({ request }) => {
    const payload = { name: 'Test Laptop QA', data: { year: 2026, price: 1999.99, cpu: 'M-test' } };
    const createRes = await request.post(PATH, { data: payload });
    expect(createRes.status()).toBe(200);
    const created = await createRes.json();

    const getRes = await request.get(`${PATH}/${created.id}`);
    expect(getRes.status()).toBe(200);
    const fetched = await getRes.json();

    expect(fetched.id).toBe(created.id);
    expect(fetched.name).toBe(payload.name);
    expect(fetched.data).toEqual(payload.data);

    await request.delete(`${PATH}/${created.id}`);
  });

  test('DELETE removes object, subsequent GET returns 404', async ({ request }) => {
    const createRes = await request.post(PATH, { data: { name: 'To Delete', data: null } });
    expect(createRes.status()).toBe(200);
    const { id } = await createRes.json();

    const deleteRes = await request.delete(`${PATH}/${id}`);
    expect(deleteRes.status()).toBe(200);
    const deleteBody = await deleteRes.json();
    expect(deleteBody.message).toMatch(/deleted/i);

    const getRes = await request.get(`${PATH}/${id}`);
    expect(getRes.status()).toBe(404);
  });

  test('POST with empty body returns 200 with null name and data', async ({ request }) => {
    const res = await request.post(PATH, { data: {} });

    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.id).toBeTruthy();
    expect(body.name).toBeNull();
    expect(body.createdAt).not.toBeNull();

    await request.delete(`${PATH}/${body.id}`);
  });

});
