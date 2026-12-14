import { createApp } from './app.js';
import { connectDB } from './config/db.js';
import { env } from './config/env.js';
import { seedDatabase } from './data/seedData.js';

async function startServer() {
  await connectDB(env.mongoUri);
  console.log(`Connected to MongoDB: ${env.mongoUri}`);

  if (env.autoSeedIfEmpty) {
    const res = await seedDatabase({ reset: false });
    if (res.seeded) {
      console.log(`Auto-seeded ${res.services} services and ${res.incidents} incidents.`);
    }
  }

  const app = createApp();
  app.listen(env.port, () => {
    console.log(`OpsPulse API listening on http://localhost:${env.port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start OpsPulse server:', err);
  process.exit(1);
});
