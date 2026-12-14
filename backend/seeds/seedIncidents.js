const dotenv = require('dotenv');
const connectDB = require('../config/db');
const { Incident } = require('../models/Incident');

dotenv.config();

const now = Date.now();
const hoursFromNow = (hours) => new Date(now + hours * 60 * 60 * 1000);

const SAMPLE_INCIDENTS = [
  {
    title: 'API Gateway 502 spike in ap-south-1',
    description:
      'Elevated 502 Bad Gateway responses observed across edge ingress nodes following upstream TLS rotation.',
    service: 'API Gateway',
    severity: 'Critical',
    status: 'Investigating',
    assignee: 'Aarav Mehta',
    dueDate: hoursFromNow(3),
  },
  {
    title: 'Primary PostgreSQL read-replica replication lag',
    description:
      'Replication lag crossed 45 seconds during scheduled analytics batch ingestion, delaying dashboard queries.',
    service: 'Database',
    severity: 'High',
    status: 'Open',
    assignee: 'Priya Nair',
    dueDate: hoursFromNow(6),
  },
  {
    title: 'OAuth refresh token timeout on mobile clients',
    description:
      'Intermittent token exchange latency spikes above 4s causing forced logouts for Android v3.4 users.',
    service: 'Auth Service',
    severity: 'High',
    status: 'Investigating',
    assignee: 'Rohan Kulkarni',
    dueDate: hoursFromNow(-2),
  },
  {
    title: 'Object storage pre-signed URL expiry mismatch',
    description:
      'Timezone offset bug in pre-signed download links generated for EU-West storage bucket.',
    service: 'Storage',
    severity: 'Medium',
    status: 'Open',
    assignee: 'Sneha Rao',
    dueDate: hoursFromNow(24),
  },
  {
    title: 'Billing export CSV button unresponsive on Safari',
    description:
      'Blob download handler blocked by popup blocker on Safari 18 when triggered asynchronously.',
    service: 'Frontend',
    severity: 'Low',
    status: 'Resolved',
    assignee: 'Kabir Sharma',
    dueDate: hoursFromNow(-12),
    resolvedAt: hoursFromNow(-15),
  },
  {
    title: 'Redis session cache eviction burst',
    description:
      'Memory fragmentation triggered LRU evictions on Auth cluster node-02; scaled cluster memory and verified hit ratio.',
    service: 'Auth Service',
    severity: 'Critical',
    status: 'Resolved',
    assignee: 'Aarav Mehta',
    dueDate: hoursFromNow(-24),
    resolvedAt: hoursFromNow(-26),
  },
];

async function seed() {
  try {
    await connectDB();
    await Incident.deleteMany({});
    const created = await Incident.insertMany(SAMPLE_INCIDENTS);
    console.log(`Seeded ${created.length} sample incidents into MongoDB.`);
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error.message);
    process.exit(1);
  }
}

seed();
