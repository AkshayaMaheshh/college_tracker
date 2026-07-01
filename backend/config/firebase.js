import admin from 'firebase-admin';
import dotenv from 'dotenv';

dotenv.config();

let db;

// Check if credentials are provided in the environment
const hasCredentials = process.env.FIREBASE_SERVICE_ACCOUNT_KEY || 
                       (process.env.FIREBASE_PROJECT_ID && 
                        process.env.FIREBASE_CLIENT_EMAIL && 
                        process.env.FIREBASE_PRIVATE_KEY);

if (hasCredentials) {
  try {
    let serviceAccount;
    
    if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
      serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
    } else {
      serviceAccount = {
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        // Handle newline formatting in private keys
        privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
      };
    }

    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount)
    });

    db = admin.firestore();
    console.log('🔥 Firebase Admin SDK initialized successfully with credentials.');
  } catch (error) {
    console.error('❌ Failed to initialize Firebase Admin SDK:', error.message);
    console.log('🔄 Falling back to mock database stub.');
    db = createMockDb();
  }
} else {
  console.warn('⚠️ No Firebase credentials detected in environment variables.');
  console.log('🔄 Initializing in mock database stub mode for development.');
  db = createMockDb();
}

// Function to generate a mock database query builder stub
function createMockDb() {
  const dummyQuery = () => ({
    where: dummyQuery,
    orderBy: dummyQuery,
    limit: dummyQuery,
    get: async () => ({
      empty: true,
      docs: [],
      forEach: () => {}
    }),
    add: async (data) => ({ id: 'mock-doc-id-' + Math.random().toString(36).substring(7), ...data }),
    doc: () => ({
      get: async () => ({ exists: false, data: () => null }),
      set: async () => {},
      update: async () => {},
      delete: async () => {}
    })
  });

  return {
    collection: (name) => {
      console.log(`[Firestore Mock] Collection requested: "${name}"`);
      return dummyQuery();
    }
  };
}

export { db };
export default admin;
