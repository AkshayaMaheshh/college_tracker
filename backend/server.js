import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { db } from './config/firebase.js';
import * as localDb from './config/localDb.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS and JSON parsing
app.use(cors());
app.use(express.json());

// Logger middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Helper check: Is the Firestore DB instance active or mock fallback?
const isMockDb = db.collection('test').add.toString().includes('mock-doc-id');

// Root Endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to the QuotaFinder API Server',
    status: 'running',
    version: '2.0.0',
    mode: isMockDb ? 'Local CSV Engine Fallback' : 'Production Firestore Engine'
  });
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    database: isMockDb ? 'Local CSV' : 'Firestore Active',
    entries: localDb.getColleges().length 
  });
});

// Upload CSV endpoint
app.post('/api/upload', express.text({ type: '*/*', limit: '10mb' }), async (req, res) => {
  try {
    const csvContent = req.body;
    if (!csvContent || typeof csvContent !== 'string') {
      return res.status(400).json({ success: false, error: 'Empty or invalid CSV content' });
    }

    const rootPath = path.resolve('tnea_cutoff_data.csv');
    const localPath = path.resolve('backend/tnea_cutoff_data.csv');

    fs.writeFileSync(rootPath, csvContent, 'utf-8');
    fs.writeFileSync(localPath, csvContent, 'utf-8');

    // Reset database cache
    localDb.clearCache();

    // If Firestore is active, seed the uploaded CSV entries to Firestore!
    if (!isMockDb) {
      console.log('🌱 Seeding uploaded entries to Firestore...');
      const entriesToUpload = localDb.loadCSVData();
      
      const batchLimit = 400;
      let batch = db.batch();
      let count = 0;
      
      for (const entry of entriesToUpload) {
        const docRef = db.collection('cutoffs').doc(`${entry.college_code}_${entry.branch_code}_${entry.year}`);
        batch.set(docRef, entry);
        count++;
        
        if (count % batchLimit === 0) {
          await batch.commit();
          batch = db.batch();
        }
      }
      if (count % batchLimit !== 0) {
        await batch.commit();
      }
      console.log(`✅ Seeded ${count} entries to Firestore.`);
    }

    res.json({ 
      success: true, 
      message: isMockDb ? 'CSV database updated successfully' : 'CSV and Firestore database updated successfully' 
    });
  } catch (error) {
    console.error('❌ POST /api/upload failed:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Colleges endpoint - returns searchable list of colleges
app.get('/api/colleges', async (req, res) => {
  try {
    const { search = '', branch = '', regions = '', cutoffRange = '', category = 'OC' } = req.query;

    if (isMockDb) {
      const data = localDb.getColleges({
        search,
        branch,
        regions: regions ? regions.split(',') : [],
        cutoffRange,
        category
      });
      return res.json({ success: true, data });
    }

    // Production Firestore implementation:
    // Read from "cutoffs" collection for 2025 records
    const snapshot = await db.collection('cutoffs')
      .where('year', '==', 2025)
      .get();

    const results = [];
    snapshot.forEach(doc => {
      const item = doc.data();
      const searchStr = search.toLowerCase();
      
      // Apply manual filter in memory (Firestore lacks robust text matching out-of-the-box)
      if (search) {
        const matchName = item.college_name.toLowerCase().includes(searchStr);
        const matchCode = String(item.college_code).includes(searchStr);
        const matchBranch = item.branch_name.toLowerCase().includes(searchStr);
        if (!matchName && !matchCode && !matchBranch) return;
      }

      results.push({
        college_code: item.college_code,
        college_name: item.college_name,
        district: item.district,
        branch_code: item.branch_code,
        branch_name: item.branch_name,
        oc: item.oc,
        bc: item.bc,
        bcm: item.bcm,
        mbc: item.mbc,
        sc: item.sc,
        sca: item.sca,
        st: item.st
      });
    });

    res.json({ success: true, data: results });
  } catch (error) {
    console.error('❌ GET /api/colleges failed:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Predict endpoint - matches student grades with database entries using preferences
app.post('/api/predict', async (req, res) => {
  try {
    const { maths, physics, chemistry, category, preferences = {} } = req.body;
    
    if (maths === undefined || physics === undefined || chemistry === undefined || !category) {
      return res.status(400).json({ success: false, error: 'Missing required marks or counseling category fields' });
    }

    const m = parseFloat(maths);
    const p = parseFloat(physics);
    const c = parseFloat(chemistry);
    const studentCutoff = m + p / 2 + c / 2;
    const targetCategory = category.toLowerCase();

    if (isMockDb) {
      const predictions = localDb.predictColleges(studentCutoff, category, preferences);
      return res.json({ success: true, cutoff: studentCutoff, predictions });
    }

    // Firestore implementation:
    const snapshot = await db.collection('cutoffs')
      .where('year', '==', 2025)
      .get();

    const { regions = [], branches = [], search = '' } = preferences;
    const predictions = [];

    snapshot.forEach(doc => {
      const item = doc.data();

      // Apply Search filter
      if (search) {
        const query = search.toLowerCase();
        const codeMatch = String(item.college_code).includes(query);
        const nameMatch = item.college_name.toLowerCase().includes(query);
        if (!codeMatch && !nameMatch) return;
      }

      // Apply Region filters
      if (regions && regions.length > 0) {
        const matchRegion = regions.some(r => r.toLowerCase() === item.district.toLowerCase());
        if (!matchRegion) return;
      }

      // Apply Branch filters
      if (branches && branches.length > 0) {
        const matchBranch = branches.some(b => b.toLowerCase() === item.branch_code.toLowerCase());
        if (!matchBranch) return;
      }

      const historicCutoff = item[targetCategory];
      if (historicCutoff === undefined) return;

      const diff = studentCutoff - historicCutoff;
      let tier = '';
      let probability = '';

      if (diff >= 5.0) {
        tier = 'High Chance';
        probability = 'Highly Likely';
      } else if (diff >= -5.0) {
        tier = 'Medium Chance';
        probability = 'Good Chance';
      } else if (diff >= -15.0) {
        tier = 'Low Chance';
        probability = 'Dream Match';
      } else {
        return; // Exclude anything below low chance
      }

      predictions.push({
        college_code: item.college_code,
        college_name: item.college_name,
        district: item.district,
        branch_code: item.branch_code,
        branch_name: item.branch_name,
        historic_cutoff: historicCutoff,
        diff: Number(diff.toFixed(2)),
        tier,
        probability
      });
    });

    // Sort predictions highest cutoff first
    predictions.sort((a, b) => b.historic_cutoff - a.historic_cutoff);

    res.json({ success: true, cutoff: studentCutoff, predictions });
  } catch (error) {
    console.error('❌ POST /api/predict failed:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Trends endpoint - returns historic trend data for charting
app.get('/api/trends', async (req, res) => {
  try {
    const { college_code, branch_code, category = 'OC' } = req.query;

    if (!college_code || !branch_code) {
      return res.status(400).json({ success: false, error: 'Missing college_code or branch_code query parameters' });
    }

    if (isMockDb) {
      const trends = localDb.getTrends(college_code, branch_code, category);
      return res.json({ success: true, trends });
    }

    // Firestore implementation:
    const snapshot = await db.collection('cutoffs')
      .where('college_code', '==', Number(college_code))
      .where('branch_code', '==', branch_code.toUpperCase())
      .get();

    const targetCategory = category.toLowerCase();
    const trends = {};

    snapshot.forEach(doc => {
      const item = doc.data();
      trends[item.year] = item[targetCategory] || 0;
    });

    res.json({ success: true, trends });
  } catch (error) {
    console.error('❌ GET /api/trends failed:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Start Server
app.listen(PORT, () => {
  console.log(`🚀 Server is successfully running on http://localhost:${PORT}`);
  console.log(`📡 Health Check endpoint active at http://localhost:${PORT}/api/health`);
});
