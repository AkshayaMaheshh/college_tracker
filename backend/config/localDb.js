import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Path to CSV file (looks in root first, then falls back to backend)
const rootCsvPath = path.resolve(__dirname, '../../tnea_cutoff_data.csv');
const localCsvPath = path.resolve(__dirname, '../tnea_cutoff_data.csv');

let cacheData = null;

// Parse the CSV safely
function loadCSVData() {
  if (cacheData) return cacheData;
  
  let targetPath = rootCsvPath;
  if (!fs.existsSync(targetPath)) {
    targetPath = localCsvPath;
  }
  
  if (!fs.existsSync(targetPath)) {
    console.error(`❌ TNEA Cutoff CSV not found at ${rootCsvPath} or ${localCsvPath}`);
    return [];
  }

  try {
    const fileContent = fs.readFileSync(targetPath, 'utf-8');
    const lines = fileContent.split(/\r?\n/).filter(line => line.trim() !== '');
    if (lines.length === 0) return [];

    const headers = lines[0].split(',').map(h => h.trim());
    
    const parsed = lines.slice(1).map(line => {
      const row = [];
      let insideQuote = false;
      let entry = '';
      
      for (let char of line) {
        if (char === '"') {
          insideQuote = !insideQuote;
        } else if (char === ',' && !insideQuote) {
          row.push(entry.trim());
          entry = '';
        } else {
          entry += char;
        }
      }
      row.push(entry.trim());

      const record = {};
      headers.forEach((header, index) => {
        let val = row[index];
        if (val !== undefined && val !== null) {
          // Parse numeric columns
          if (!isNaN(val) && val !== '') {
            record[header] = Number(val);
          } else {
            record[header] = val;
          }
        }
      });
      return record;
    });

    cacheData = parsed;
    console.log(`📦 Loaded ${parsed.length} cutoff entries from CSV.`);
    return parsed;
  } catch (error) {
    console.error('❌ Error parsing cutoff CSV:', error.message);
    return [];
  }
}

// Predict colleges based on student marks, category, and preferred filters
export function predictColleges(cutoff, category, preferences = {}) {
  const data = loadCSVData();
  const studentCutoff = parseFloat(cutoff) || 0;
  const targetCategory = (category || 'OC').toLowerCase();
  
  const { regions = [], branches = [], search = '' } = preferences;

  // Filter down to the latest year (2025) for current predictive marks
  const latestYearData = data.filter(item => item.year === 2025);

  const results = [];

  latestYearData.forEach(item => {
    // 1. Filter by search (name or code)
    if (search) {
      const query = search.toLowerCase();
      const codeMatch = String(item.college_code).includes(query);
      const nameMatch = item.college_name.toLowerCase().includes(query);
      if (!codeMatch && !nameMatch) return;
    }

    // 2. Filter by regions (districts)
    if (regions && regions.length > 0) {
      const matchRegion = regions.some(r => r.toLowerCase() === item.district.toLowerCase());
      if (!matchRegion) return;
    }

    // 3. Filter by preferred course branches
    if (branches && branches.length > 0) {
      const matchBranch = branches.some(b => b.toLowerCase() === item.branch_code.toLowerCase());
      if (!matchBranch) return;
    }

    // Get the category cutoff value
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
      return; // Skip anything below low chance
    }

    results.push({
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

  // Sort by cutoff highest first
  return results.sort((a, b) => b.historic_cutoff - a.historic_cutoff);
}

// Fetch lists of colleges (optionally searched and filtered)
export function getColleges(options = {}) {
  const { search = '', branch = '', regions = [], cutoffRange = '', category = 'OC' } = options;
  const data = loadCSVData();
  
  const latestData = data.filter(item => item.year === 2025);
  const previousData = data.filter(item => item.year === 2024);
  
  // Create a map of 2024 records for fast lookup
  const prevMap = new Map();
  previousData.forEach(item => {
    const key = `${item.college_code}_${item.branch_code}`;
    prevMap.set(key, item);
  });
  
  let filtered = latestData;
  
  // 1. Filter by Search (college name, college code, branch name)
  if (search) {
    const q = search.toLowerCase();
    filtered = filtered.filter(item => 
      String(item.college_code).includes(q) || 
      item.college_name.toLowerCase().includes(q) ||
      item.branch_name.toLowerCase().includes(q)
    );
  }
  
  // 2. Filter by Branch (code)
  if (branch) {
    const bCode = branch.toLowerCase();
    filtered = filtered.filter(item => item.branch_code.toLowerCase() === bCode);
  }
  
  // 3. Filter by Region (districts list)
  if (regions && regions.length > 0) {
    const normalizedRegions = regions.map(r => r.toLowerCase());
    filtered = filtered.filter(item => normalizedRegions.includes(item.district.toLowerCase()));
  }
  
  // 4. Filter by Cutoff Range
  if (cutoffRange) {
    const catField = category.toLowerCase();
    if (cutoffRange.startsWith('<')) {
      const maxVal = parseFloat(cutoffRange.slice(1));
      filtered = filtered.filter(item => {
        const val = parseFloat(item[catField]);
        return !isNaN(val) && val < maxVal;
      });
    } else if (cutoffRange.endsWith('+')) {
      const minVal = parseFloat(cutoffRange.slice(0, -1));
      filtered = filtered.filter(item => {
        const val = parseFloat(item[catField]);
        return !isNaN(val) && val >= minVal;
      });
    } else if (cutoffRange.includes('-')) {
      const [minStr, maxStr] = cutoffRange.split('-');
      const minVal = parseFloat(minStr);
      const maxVal = parseFloat(maxStr);
      filtered = filtered.filter(item => {
        const val = parseFloat(item[catField]);
        return !isNaN(val) && val >= minVal && val <= maxVal;
      });
    }
  }
  
  // Return records mapped to include 2024 cutoffs
  return filtered.map(item => {
    const key = `${item.college_code}_${item.branch_code}`;
    const prevItem = prevMap.get(key) || {};
    return {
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
      st: item.st,
      // 2024 cutoffs
      oc_2024: prevItem.oc || null,
      bc_2024: prevItem.bc || null,
      bcm_2024: prevItem.bcm || null,
      mbc_2024: prevItem.mbc || null,
      sc_2024: prevItem.sc || null,
      sca_2024: prevItem.sca || null,
      st_2024: prevItem.st || null
    };
  });
}

// Fetch historical 3-year trends for a specific college and branch
export function getTrends(collegeCode, branchCode, category) {
  const data = loadCSVData();
  const targetCategory = (category || 'OC').toLowerCase();
  
  const matched = data.filter(item => 
    item.college_code === Number(collegeCode) && 
    item.branch_code.toUpperCase() === branchCode.toUpperCase()
  );

  const trends = {};
  matched.forEach(item => {
    trends[item.year] = item[targetCategory] || 0;
  });

  return trends;
}

export function clearCache() {
  cacheData = null;
}

export { loadCSVData };
