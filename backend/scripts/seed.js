import { db } from '../config/firebase.js';
import { loadCSVData } from '../config/localDb.js';

async function seedDatabase() {
  console.log('🌱 Starting database seed script...');

  // Check if we are running in mock mode
  if (db.collection('test').add.toString().includes('[Firestore Mock]')) {
    console.error('❌ Cannot seed Firestore: Firebase credentials not set or in mock fallback mode.');
    console.log('💡 To configure Firebase, update your backend/.env file with service account details.');
    process.exit(1);
  }

  const entries = loadCSVData();
  if (entries.length === 0) {
    console.error('❌ No entries found in dataset CSV to upload.');
    process.exit(1);
  }

  console.log(`📤 Uploading ${entries.length} entries to Firestore "cutoffs" collection. Batch writing...`);

  // Firestore batch writes are limited to 500 documents per batch
  const batchLimit = 400;
  let batch = db.batch();
  let count = 0;
  let batchesCount = 0;

  for (const entry of entries) {
    const docRef = db.collection('cutoffs').doc(`${entry.college_code}_${entry.branch_code}_${entry.year}`);
    batch.set(docRef, entry);
    count++;

    if (count % batchLimit === 0) {
      await batch.commit();
      batchesCount++;
      console.log(`✅ Committed batch ${batchesCount} (${count} documents uploaded)`);
      batch = db.batch();
    }
  }

  // Commit remaining entries
  if (count % batchLimit !== 0) {
    await batch.commit();
    batchesCount++;
    console.log(`✅ Committed final batch ${batchesCount} (${count} documents uploaded)`);
  }

  console.log('🎉 Firestore seeding successfully completed!');
  process.exit(0);
}

seedDatabase().catch(err => {
  console.error('❌ Seeding failed with error:', err);
  process.exit(1);
});
