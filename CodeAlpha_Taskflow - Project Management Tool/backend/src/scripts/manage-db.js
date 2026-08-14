import { initDb, resetDatabase, seedInitialData } from '../config/db.js';

async function main() {
  const action = process.argv[2];

  await initDb();

  if (action === 'reset') {
    console.log('Resetting database...');
    await resetDatabase();
    console.log('Database reset complete.');
  } else if (action === 'seed') {
    console.log('Seeding demo data...');
    await seedInitialData();
    console.log('Database seeding complete.');
  } else {
    console.log('Usage: node src/scripts/manage-db.js [reset|seed]');
  }

  process.exit(0);
}

main().catch(err => {
  console.error('Database management error:', err);
  process.exit(1);
});
