# Installation & Setup Guide

## Quick Start (5 minutes)

### Step 1: Install Node.js
If you don't have Node.js installed:
1. Download from https://nodejs.org/ (LTS version recommended)
2. Run the installer and follow prompts
3. Verify installation: `node --version` and `npm --version`

### Step 2: Navigate to Project
```bash
cd "C:\Users\Tharush Dineth\Desktop\EOB Chases Dashboard"
```

### Step 3: Install Dependencies
```bash
npm install
```

This installs all required packages listed in `package.json`:
- Express.js (web framework)
- Multer (file uploads)
- XLSX (Excel parsing)
- CORS (cross-origin support)
- Nodemon (auto-reload in dev mode)

### Step 4: Start the Server
**Production mode:**
```bash
npm start
```

**Development mode (with auto-reload):**
```bash
npm run dev
```

### Step 5: Access Dashboard
Open your web browser and go to:
```
http://localhost:3000
```

---

## Detailed Installation Steps

### Prerequisites Check

**Windows Command Prompt:**
```cmd
node --version
npm --version
npm list --global
```

**Expected Output:**
```
v16.0.0 or higher
8.0.0 or higher
```

### Directory Structure Verification

Ensure your project has this structure:
```
EOB Chases Dashboard/
├── server.js
├── package.json
├── .gitignore
├── README.md
├── ARCHITECTURE.md
├── data/                    (created automatically)
├── public/
│   ├── index.html
│   ├── js/
│   │   └── app.js
│   └── css/
│       └── styles.css
└── node_modules/           (created after npm install)
```

### Dependency Installation

```bash
# From project root directory
npm install

# Verify installation
npm list
```

**Expected output:**
```
eob-dashboard@1.0.0
├── cors@2.8.5
├── express@4.18.2
├── multer@1.4.5-lts.1
└── xlsx@0.18.5

dev dependencies:
└── nodemon@3.0.1
```

---

## Running the Application

### Development Mode (Recommended)

```bash
npm run dev
```

**Benefits:**
- Auto-restarts server on code changes
- Better error logging
- Live reload capabilities

**Expected Console Output:**
```
🚀 Initializing EOB Dashboard...
🚀 Server running on http://localhost:3000
📊 Dashboard available at http://localhost:3000/
```

### Production Mode

```bash
npm start
```

**Console Output:**
```
Server running on http://localhost:3000
Dashboard available at http://localhost:3000/
```

---

## First-Time Usage

### 1. Access Dashboard
- Open http://localhost:3000 in your browser
- You should see the upload area with two file upload zones

### 2. Prepare Sample Data

**Sample Manual Master File (Excel):**
| Extracted date | Check Number | Payor Name | Claim Number | Extracted Source | Extracted By |
|---|---|---|---|---|---|
| 2024-01-15 | CHK001 | Blue Cross | CLM001 | Availity | Agent1 |
| 2024-01-15 | CHK002 | United | CLM002 | AvantGarde | Agent2 |

**Sample Automation File (Excel):**
| Source | Payor | Category | Count | Extraction Date |
|---|---|---|---|---|
| Availity | Blue Cross | Claim | 50 | 2024-01-15 |
| AvantGarde | United | EOB | 30 | 2024-01-15 |

### 3. Upload Files
1. Click "Select Manual .xlsx"
2. Choose your manual master file
3. Click "Select Auto .xlsx"
4. Choose your automation file
5. Dashboard populates with data

### 4. Explore Features
- Select dates from dropdown
- View KPIs and charts
- Search/filter tables
- Export PDF report

---

## Troubleshooting

### Port Already in Use

**Error:**
```
listen EADDRINUSE: address already in use :::3000
```

**Solution:**
```bash
# Use a different port
PORT=8080 npm start

# Or kill process on port 3000
# Windows:
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Mac/Linux:
lsof -i :3000
kill -9 <PID>
```

### Module Not Found

**Error:**
```
Cannot find module 'express'
```

**Solution:**
```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

### File Upload Fails

**Possible Causes:**
- Excel headers don't match exactly
- File format not .xlsx
- File too large

**Solutions:**
1. Verify column names are exact (case-sensitive)
2. Save file as .xlsx (not .xls or .csv)
3. Keep file under 50MB

### Charts Not Displaying

**Solution:**
1. Check browser console for errors (F12)
2. Verify Chart.js is loaded
3. Try different browser
4. Clear browser cache (Ctrl+Shift+Delete)

### PDF Export Not Working

**Solution:**
1. Ensure JavaScript is enabled
2. Try different browser
3. Check browser console for errors
4. Verify all data is loaded first

---

## Environment Configuration

### Environment Variables

Create a `.env` file in project root:
```env
PORT=3000
NODE_ENV=development
LOG_LEVEL=info
```

### Settings

Edit `server.js` for advanced configuration:

```javascript
// Change port
const PORT = process.env.PORT || 3000;

// Adjust file upload size limit
const upload = multer({
  storage: storage,
  limits: { fileSize: 100 * 1024 * 1024 } // 100MB
});
```

---

## Development Workflow

### File Editing Tips

1. **Backend Changes**: Edit `server.js`
   - Restart happens automatically with `npm run dev`
   - Check console for errors

2. **Frontend Changes**: Edit `public/js/app.js`
   - Refresh browser (F5) to see changes
   - Check browser console (F12) for errors

3. **Styling Changes**: Edit `public/css/styles.css`
   - Refresh browser to see changes

### Common Development Tasks

**Debug API Response:**
```javascript
// In browser console
fetch('/api/dates').then(r => r.json()).then(console.log)
```

**Check Server Logs:**
```bash
# Terminal shows all API calls and errors
# Look for error messages and stack traces
```

**Test Backend Locally:**
```bash
# Test API endpoint directly
curl http://localhost:3000/api/dates

# Or use Postman/Insomnia
```

---

## Data Management

### Data Storage Location
```
project/data/
├── manual.json    (auto-created on first upload)
└── auto.json      (auto-created on first upload)
```

### Clear All Data
```bash
# Via API
curl -X POST http://localhost:3000/api/clear

# Or manually delete data/ folder
# It will be recreated on next upload
```

### Backup Data
```bash
# Windows
copy data\*.json backups\

# Mac/Linux
cp data/*.json backups/
```

---

## Performance Tips

### For Large Files (>10MB)

1. **Increase Upload Timeout:**
   ```javascript
   app.use(express.json({ limit: '100mb' }));
   ```

2. **Use Development Mode:**
   ```bash
   npm run dev
   ```

3. **Monitor Memory:**
   - Keep browser developer tools open (F12)
   - Check "Memory" tab during upload

### Optimize Dashboard

1. **For Slow Internet:**
   - Export smaller date ranges
   - Filter before export

2. **For Better Performance:**
   - Close other browser tabs
   - Use Chrome for best performance
   - Enable hardware acceleration

---

## Next Steps

1. **Read Documentation:**
   - `README.md` - Overview and features
   - `ARCHITECTURE.md` - System design
   - This file - Installation guide

2. **Explore Code:**
   - `server.js` - Backend logic
   - `public/js/app.js` - Frontend logic
   - `public/index.html` - UI structure

3. **Customize:**
   - Add your company logo
   - Adjust colors/styling
   - Add new features

4. **Deploy:**
   - Local testing complete
   - Ready for production setup
   - See deployment section of ARCHITECTURE.md

---

## Getting Help

### Check Error Logs

**Browser Console (F12):**
```
- Look for red error messages
- Check "Console" tab
- Check "Network" tab for failed requests
```

**Server Console:**
```
- Watch for server errors
- Check file processing messages
- Monitor for crashes
```

### Common Issues

| Issue | Solution |
|-------|----------|
| Blank page loads | Check browser console (F12) for errors |
| Upload fails | Verify Excel headers match exactly |
| Charts missing | Refresh page (F5) and try again |
| Slow performance | Close other apps, try smaller files |
| Port in use | Change PORT environment variable |

---

## System Requirements

| Component | Requirement |
|-----------|-------------|
| Node.js | v14+ (v16+ recommended) |
| npm | v6+ |
| Browser | Chrome, Firefox, Safari, Edge |
| RAM | 512MB minimum, 2GB recommended |
| Disk Space | 200MB minimum |
| OS | Windows, Mac, Linux |

---

## Support & Feedback

For issues or suggestions:
1. Check this guide first
2. Review ARCHITECTURE.md for system design
3. Check browser/server console for errors
4. Contact development team

---

**Last Updated**: January 2024  
**Version**: 1.0  
**Status**: Ready for Production
