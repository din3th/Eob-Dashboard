const express = require('express');
const multer = require('multer');
const XLSX = require('xlsx');
const path = require('path');
const cors = require('cors');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;
const IS_PRODUCTION = process.env.VERCEL === '1' || process.env.NODE_ENV === 'production';

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Ensure data directory exists (local only)
const dataDir = path.join(__dirname, 'data');
if (!IS_PRODUCTION && !fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({ storage: storage, limits: { fileSize: 50 * 1024 * 1024 } });

// In-memory data storage
let manualData = [];
let autoData = [];

// Load data from files on startup (local development only)
function loadDataFromFiles() {
    if (IS_PRODUCTION) {
        console.log('📝 Running in Vercel - using session storage only');
        return;
    }
    const manualFile = path.join(dataDir, 'manual.json');
    const autoFile = path.join(dataDir, 'auto.json');
    
    if (fs.existsSync(manualFile)) {
        manualData = JSON.parse(fs.readFileSync(manualFile, 'utf8'));
    }
    if (fs.existsSync(autoFile)) {
        autoData = JSON.parse(fs.readFileSync(autoFile, 'utf8'));
    }
    console.log('✅ Data loaded from files');
}

// Save data to files (local development only)
function saveDataToFiles() {
    if (IS_PRODUCTION) {
        console.log('💾 In-memory storage on Vercel');
        return;
    }
    try {
        if (!fs.existsSync(dataDir)) {
            fs.mkdirSync(dataDir, { recursive: true });
        }
        fs.writeFileSync(path.join(dataDir, 'manual.json'), JSON.stringify(manualData, null, 2));
        fs.writeFileSync(path.join(dataDir, 'auto.json'), JSON.stringify(autoData, null, 2));
        console.log('✅ Data saved to files');
    } catch (error) {
        console.error('❌ Error saving data:', error.message);
    }
}

// Helper function to format dates
function formatDate(dateVal) {
    if (dateVal == null) return null;
    if (typeof dateVal === 'number') {
        const dateObj = new Date(Math.round((dateVal - 25569) * 86400 * 1000));
        return `${dateObj.getUTCFullYear()}-${String(dateObj.getUTCMonth() + 1).padStart(2, '0')}-${String(dateObj.getUTCDate()).padStart(2, '0')}`;
    }
    if (typeof dateVal === 'string') {
        if (dateVal.includes('/')) {
            const parts = dateVal.split('/');
            if (parts.length === 3) return `${parts[2]}-${parts[0].padStart(2, '0')}-${parts[1].padStart(2, '0')}`;
        }
        const parsed = new Date(dateVal);
        if (!isNaN(parsed.getTime())) return `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, '0')}-${String(parsed.getDate()).padStart(2, '0')}`;
    }
    return String(dateVal);
}

// Initialize data on startup
loadDataFromFiles();

// API endpoint to upload manual file
app.post('/api/upload/manual', upload.single('file'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const workbook = XLSX.read(req.file.buffer, { type: 'buffer' });
        const sheetName = workbook.SheetNames[0];
        const jsonData = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);

        if (jsonData.length === 0) {
            return res.status(400).json({ error: 'File is empty' });
        }

        // Validate headers
        const requiredHeaders = ['Extracted date', 'Check Number', 'Payor Name', 'Claim Number', 'Extracted Source', 'Extracted By'];
        const keys = Object.keys(jsonData[0] || {});
        const missing = requiredHeaders.filter(h => !keys.includes(h));
        if (missing.length > 0) {
            return res.status(400).json({ error: `Missing Columns: ${missing.join(', ')}` });
        }

        manualData = jsonData.map(row => {
            const dateStr = formatDate(row['Extracted date']);
            return { ...row, _normalizedDate: dateStr };
        }).filter(row => row._normalizedDate);

        saveDataToFiles();
        res.json({ message: 'Manual file uploaded successfully', count: manualData.length });
    } catch (error) {
        console.error('Error processing manual file:', error);
        res.status(500).json({ error: 'Error processing manual file' });
    }
});

// API endpoint to upload auto file
app.post('/api/upload/auto', upload.single('file'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const workbook = XLSX.read(req.file.buffer, { type: 'buffer' });
        const sheetName = workbook.SheetNames[0];
        const jsonData = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);

        if (jsonData.length === 0) {
            return res.status(400).json({ error: 'File is empty' });
        }

        // Validate headers
        const requiredHeaders = ['Source', 'Payor', 'Category', 'Count', 'Extraction Date'];
        const keys = Object.keys(jsonData[0] || {});
        const missing = requiredHeaders.filter(h => !keys.includes(h));
        if (missing.length > 0) {
            return res.status(400).json({ error: `Missing Columns: ${missing.join(', ')}` });
        }

        autoData = jsonData.map(row => {
            const dateStr = formatDate(row['Extraction Date']);
            return { ...row, _normalizedDate: dateStr };
        }).filter(row => row._normalizedDate);

        saveDataToFiles();
        res.json({ message: 'Auto file uploaded successfully', count: autoData.length });
    } catch (error) {
        console.error('Error processing auto file:', error);
        res.status(500).json({ error: 'Error processing auto file' });
    }
});

// API endpoint to get available dates
app.get('/api/dates', (req, res) => {
    const manualDates = manualData.map(r => r._normalizedDate);
    const autoDates = autoData.map(r => r._normalizedDate);
    const uniqueDates = [...new Set([...manualDates, ...autoDates])].sort().reverse();
    res.json(uniqueDates);
});

// API endpoint to get manual data for a date
app.get('/api/manual/:date', (req, res) => {
    const dateStr = req.params.date;
    const filteredData = manualData.filter(row => row._normalizedDate === dateStr);

    const eobMap = new Map();
    const agentsSet = new Set();
    let totalClaims = 0;

    filteredData.forEach(row => {
        const checkNum = String(row['Check Number'] || 'N/A');
        const payor = row['Payor Name'] || 'Unknown';
        const source = row['Extracted Source'] || 'Unknown';
        const claim = row['Claim Number'];
        const agent = row['Extracted By'];

        if (agent && String(agent).trim() !== '') agentsSet.add(String(agent).trim());

        if (!eobMap.has(checkNum)) {
            eobMap.set(checkNum, { checkNum, payor, source, claims: new Set() });
        }
        if (claim) {
            eobMap.get(checkNum).claims.add(claim);
            totalClaims++;
        }
    });

    const kpis = {
        eobs: eobMap.size,
        claims: totalClaims,
        agents: agentsSet.size
    };

    const tableGroupMap = new Map();
    const payorCounts = {};

    Array.from(eobMap.values()).forEach(eob => {
        payorCounts[eob.payor] = (payorCounts[eob.payor] || 0) + 1;
        const groupKey = `${eob.source}|${eob.payor}`;
        if (!tableGroupMap.has(groupKey)) {
            tableGroupMap.set(groupKey, { source: eob.source, payor: eob.payor, eobCount: 0, claims: new Set() });
        }
        const group = tableGroupMap.get(groupKey);
        group.eobCount += 1;
        eob.claims.forEach(c => group.claims.add(c));
    });

    const tableData = Array.from(tableGroupMap.values()).map(g => ({
        source: g.source, payor: g.payor, eobCount: g.eobCount, claimCount: g.claims.size
    }));

    res.json({ kpis, payorCounts, tableData });
});

// API endpoint to get auto data for a date
app.get('/api/auto/:date', (req, res) => {
    const dateStr = req.params.date;
    const filteredData = autoData.filter(row => row._normalizedDate === dateStr);

    const autoGroupMap = new Map();
    filteredData.forEach(row => {
        const source = String(row['Source'] || 'Unknown').trim();
        const payor = String(row['Payor'] || 'Unknown').trim();
        const category = String(row['Category'] || 'Unknown').trim();
        const count = parseInt(row['Count']) || 0;

        const key = `${source}|${payor}|${category}`;
        if (!autoGroupMap.has(key)) {
            autoGroupMap.set(key, { source, payor, category, count: 0 });
        }
        autoGroupMap.get(key).count += count;
    });

    const tableData = Array.from(autoGroupMap.values());
    res.json({ tableData });
});

// API endpoint to get trend data
app.get('/api/trend', (req, res) => {
    const uniqueDatesSet = new Set();
    const sourceMap = {};

    manualData.forEach(row => {
        const d = row._normalizedDate;
        const checkNum = String(row['Check Number'] || 'N/A');
        const source = String(row['Extracted Source'] || 'Unknown').trim();

        uniqueDatesSet.add(d);
        if (!sourceMap[source]) sourceMap[source] = {};
        if (!sourceMap[source][d]) sourceMap[source][d] = new Set();
        sourceMap[source][d].add(checkNum);
    });

    const sortedDates = Array.from(uniqueDatesSet).sort();
    const sources = Object.keys(sourceMap);
    const datasets = [];

    const customColors = { 'availity': '#f97316', 'cigna': '#84cc16' };
    const fallbackColors = ['#3b82f6', '#8b5cf6', '#ec4899', '#06b6d4', '#ef4444', '#f59e0b'];
    let fallbackIndex = 0;

    sources.forEach(source => {
        const dataPoints = sortedDates.map(d => sourceMap[source][d] ? sourceMap[source][d].size : 0);
        let color = customColors[source.toLowerCase()];
        if (!color) {
            color = fallbackColors[fallbackIndex % fallbackColors.length];
            fallbackIndex++;
        }

        datasets.push({
            label: source, data: dataPoints, borderColor: color, backgroundColor: color,
            borderWidth: 2, pointBackgroundColor: color, fill: false, tension: 0.3
        });
    });

    res.json({ labels: sortedDates, datasets });
});

// API endpoint to get dashboard status
app.get('/api/status', (req, res) => {
    res.json({
        manualRecords: manualData.length,
        autoRecords: autoData.length,
        dataLoaded: manualData.length > 0 || autoData.length > 0
    });
});

// API endpoint to clear all data
app.post('/api/clear', (req, res) => {
    manualData = [];
    autoData = [];
    fs.unlinkSync(path.join(dataDir, 'manual.json')).catch(() => {});
    fs.unlinkSync(path.join(dataDir, 'auto.json')).catch(() => {});
    res.json({ message: 'All data cleared' });
});

// Load data on startup
loadDataFromFiles();

app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📊 Dashboard available at http://localhost:${PORT}/`);
});