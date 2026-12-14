const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const app = require('../server');
const connectDB = require('../config/db');
const { Incident } = require('../models/Incident');

const TEST_MONGO_URI =
  process.env.TEST_MONGO_URI || 'mongodb://127.0.0.1:27017/incidentflow_test';

let server;
let baseUrl;

async function request(path, options = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });
  const body = await response.json();
  return { status: response.status, body };
}

describe('IncidentFlow REST API Integration Tests', () => {
  before(async () => {
    await connectDB(TEST_MONGO_URI);
    await Incident.deleteMany({});

    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const address = server.address();
    baseUrl = `http://127.0.0.1:${address.port}`;
  });

  after(async () => {
    await Incident.deleteMany({});
    await mongoose.connection.close();
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it('GET /api/health returns service status ok', async () => {
    const res = await request('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.status, 'ok');
  });

  it('runs full CRUD, search, filter, sort, status, and validation workflows', async () => {
    const futureDate1 = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString();
    const futureDate2 = new Date(Date.now() + 10 * 60 * 60 * 1000).toISOString();

    // 1. Create incident A
    const createA = await request('/api/incidents', {
      method: 'POST',
      body: JSON.stringify({
        title: 'API Gateway 502 spike',
        description: 'Upstream timeout on edge ingress nodes in ap-south-1.',
        service: 'API Gateway',
        severity: 'Critical',
        status: 'Open',
        assignee: 'Aarav Mehta',
        dueDate: futureDate2,
      }),
    });
    assert.equal(createA.status, 201);
    assert.equal(createA.body.success, true);
    assert.ok(createA.body.data._id);
    const idA = createA.body.data._id;

    // 2. Create incident B with earlier due date
    const createB = await request('/api/incidents', {
      method: 'POST',
      body: JSON.stringify({
        title: 'Database replica lag alert',
        description: 'Read replica lag exceeded 30 seconds during ETL run.',
        service: 'Database',
        severity: 'High',
        status: 'Investigating',
        assignee: 'Priya Nair',
        dueDate: futureDate1,
      }),
    });
    assert.equal(createB.status, 201);
    const idB = createB.body.data._id;

    // 3. Retrieve all sorted by dueDate asc
    const listAll = await request('/api/incidents?sortBy=dueDate&order=asc');
    assert.equal(listAll.status, 200);
    assert.equal(listAll.body.count, 2);
    assert.equal(listAll.body.data[0]._id, idB);
    assert.equal(listAll.body.stats.total, 2);
    assert.equal(listAll.body.stats.open, 1);
    assert.equal(listAll.body.stats.investigating, 1);
    assert.equal(listAll.body.stats.criticalActive, 1);

    // 4. Retrieve single incident
    const getOne = await request(`/api/incidents/${idA}`);
    assert.equal(getOne.status, 200);
    assert.equal(getOne.body.data.title, 'API Gateway 502 spike');

    // 5. Search by title
    const searchRes = await request('/api/incidents?search=replica');
    assert.equal(searchRes.status, 200);
    assert.equal(searchRes.body.count, 1);
    assert.equal(searchRes.body.data[0]._id, idB);

    // 6. Filter by severity and status
    const filterRes = await request('/api/incidents?severity=Critical&status=Open');
    assert.equal(filterRes.status, 200);
    assert.equal(filterRes.body.count, 1);
    assert.equal(filterRes.body.data[0]._id, idA);

    // 7. Update incident & resolve status (verifies resolvedAt lifecycle)
    const resolveRes = await request(`/api/incidents/${idA}`, {
      method: 'PUT',
      body: JSON.stringify({
        status: 'Resolved',
        description: 'Rolled back TLS rotation and confirmed 200 OK rates.',
      }),
    });
    assert.equal(resolveRes.status, 200);
    assert.equal(resolveRes.body.data.status, 'Resolved');
    assert.ok(resolveRes.body.data.resolvedAt);

    // Reopen clears resolvedAt
    const reopenRes = await request(`/api/incidents/${idA}`, {
      method: 'PUT',
      body: JSON.stringify({ status: 'Open' }),
    });
    assert.equal(reopenRes.status, 200);
    assert.equal(reopenRes.body.data.resolvedAt, null);

    // 8. Validation errors (invalid payload, invalid ObjectId, 404)
    const badCreate = await request('/api/incidents', {
      method: 'POST',
      body: JSON.stringify({
        title: 'Hi',
        description: 'No',
        service: 'UnknownService',
        dueDate: 'not-a-date',
      }),
    });
    assert.equal(badCreate.status, 400);
    assert.equal(badCreate.body.success, false);

    const badId = await request('/api/incidents/invalid-id-123');
    assert.equal(badId.status, 400);

    const missingId = await request('/api/incidents/507f1f77bcf86cd799439011');
    assert.equal(missingId.status, 404);

    // 9. Delete incident & verify removal from MongoDB
    const delRes = await request(`/api/incidents/${idB}`, { method: 'DELETE' });
    assert.equal(delRes.status, 200);

    const verifyDeleted = await request(`/api/incidents/${idB}`);
    assert.equal(verifyDeleted.status, 404);
  });
});
