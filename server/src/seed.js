import { connectDB, disconnectDB } from './config/db.js';
import { env } from './config/env.js';
import { seedDatabase } from './data/seedData.js';

async function seed() {
  await connectDB(env.mongoUri);
  const result = await seedDatabase({ reset: true });
  console.log(`Seeded ${result.services} services and ${result.incidents} incidents.`);
  await disconnectDB();
}

seed().catch(async (err) => {
  console.error('Seed failed:', err);
  await disconnectDB();
  process.exit(1);
});
