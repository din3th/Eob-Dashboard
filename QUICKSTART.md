# 🚀 QUICK START GUIDE - Get Running in 5 Minutes

## One-Time Setup

### 1️⃣ Install NodeJS (if not already installed)
- Download: https://nodejs.org/
- Install LTS version
- Verify: Open PowerShell and run:
  ```powershell
  node --version
  npm --version
  ```

### 2️⃣ Navigate to Project
```powershell
cd "C:\Users\Tharush Dineth\Desktop\EOB Chases Dashboard"
```

### 3️⃣ Install Dependencies (One-time only)
```powershell
npm install
```

## Start Dashboard (Every Time)

### ▶️ Run the Server
Choose one:

**Production Mode** (recommended):
```powershell
npm start
```

**Development Mode** (auto-reloads on code changes):
```powershell
npm run dev
```

### 📱 Open Dashboard
```
http://localhost:3000
```

---

## Use the Dashboard

### ✅ Upload Your Files

1. **Manual File** - Click "Load Manual" button
   - Select your manual master Excel file
   - Must have columns: Extracted date, Check Number, Payor Name, Claim Number, Extracted Source, Extracted By

2. **Auto File** - Click "Load Auto" button
   - Select your automation summary Excel file
   - Must have columns: Source, Payor, Category, Count, Extraction Date

### 📊 View Data

- **Select Date**: Choose from dropdown
- **View KPIs**: See EOBs, Claims, Agents metrics
- **See Charts**: Historical trend and payor distribution
- **Filter Tables**: Use search boxes to find records
- **Export PDF**: Click "Export PDF" button

---

## Commands Reference

| Command | Purpose |
|---------|---------|
| `npm install` | Install dependencies (one-time) |
| `npm start` | Run server (production) |
| `npm run dev` | Run server (development with auto-reload) |
| `PORT=8080 npm start` | Run on different port |

---

## Troubleshooting

### ❌ "Port 3000 is already in use"
```powershell
PORT=3001 npm start
```

### ❌ "Cannot find module 'express'"
```powershell
npm install
```

### ❌ Excel upload fails
- Check column headers match exactly (case-sensitive)
- Make sure file is .xlsx format
- Try with smaller file first

### ✅ All working?
If you see the dashboard at http://localhost:3000, you're good to go! 🎉

---

## File Format Requirements

### Manual Master File (REQUIRED COLUMNS):
```
| Extracted date | Check Number | Payor Name | Claim Number | Extracted Source | Extracted By |
| 2024-01-15    | CHK001      | Blue Cross | CLM001      | Availity         | Agent1       |
```

### Automation Summary File (REQUIRED COLUMNS):
```
| Source   | Payor      | Category | Count | Extraction Date |
| Availity | Blue Cross | Claim    | 50    | 2024-01-15     |
```

---

## First Success Checklist

- [ ] Node.js installed (`node --version` shows v14+)
- [ ] In correct directory (`EOB Chases Dashboard` folder)
- [ ] Dependencies installed (`npm install` completed)
- [ ] Server running (`npm start` shows no errors)
- [ ] Dashboard loads (`http://localhost:3000` works)
- [ ] Can upload files (click upload buttons)
- [ ] Data displays (dashboard shows data after upload)
- [ ] Charts render (graphs appear after upload)
- [ ] Can export PDF (Export button works)

---

## Full Documentation

- 📄 **README.md** - Features and capabilities
- 📄 **ARCHITECTURE.md** - System design and data flow
- 📄 **INSTALLATION.md** - Detailed setup guide
- 📄 **PROJECT_SUMMARY.md** - Complete project overview

---

## Need Help?

1. Check the appropriate `.md` file above
2. Look at browser console (F12 → Console tab)
3. Check server output in PowerShell
4. Verify your Excel file format matches requirements

---

**Status**: ✅ Ready to Use  
**Version**: 1.0  
**Architecture**: 3-Tier (Frontend, Backend, Data)

**Start now**: `npm start` then open http://localhost:3000
