# Vercel Deployment Guide

## Overview

This guide walks you through deploying the EOB Dashboard to Vercel for free, global hosting.

**Important**: When deployed to Vercel with session storage, data will **persist during your session** but **reset after each server restart or deployment**. For permanent data storage, upgrade to a database (see Optional: Add Database section).

---

## Step 1: Prepare Your Project

### Verify Project Files
Ensure your project has:
```
EOB Chases Dashboard/
├── server.js
├── package.json
├── vercel.json          ✅ (auto-created)
├── .vercelignore        ✅ (auto-created)
├── public/
│   ├── index.html
│   ├── js/app.js
│   └── css/styles.css
└── node_modules/        (will be created by Vercel)
```

### Verify package.json

Check your `package.json` has correct scripts:
```json
{
  "name": "eob-dashboard",
  "version": "1.0.0",
  "description": "EOB Chases Dashboard",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  },
  "dependencies": {
    "cors": "^2.8.5",
    "express": "^4.18.2",
    "multer": "^1.4.5-lts.1",
    "xlsx": "^0.18.5"
  },
  "devDependencies": {
    "nodemon": "^3.0.1"
  }
}
```

---

## Step 2: Push Code to GitHub

Vercel deploys directly from GitHub. Follow these steps:

### Create GitHub Repository
1. Go to https://github.com/new
2. Repository name: `eob-dashboard`
3. Add description: `EOB Chases Dashboard - 3-tier architecture`
4. Click "Create repository"

### Push Your Code
```bash
# From project directory
git init
git add .
git commit -m "Initial EOB Dashboard commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/eob-dashboard.git
git push -u origin main
```

Replace `YOUR_USERNAME` with your GitHub username.

---

## Step 3: Deploy to Vercel

### Option A: Via Vercel Website (Recommended)

1. **Go to Vercel**
   - Visit https://vercel.com
   - Click "Sign Up" or "Log In" with your GitHub account

2. **Connect GitHub**
   - Click "Import Project"
   - Select "Import Git Repository"
   - Paste your GitHub URL: `https://github.com/YOUR_USERNAME/eob-dashboard`
   - Click "Continue"

3. **Configure Project**
   - Framework: Select "Other"
   - Root Directory: Leave as `.`
   - Build Command: `npm install`
   - Output Directory: Leave empty
   - Click "Deploy"

4. **Wait for Deployment**
   - Vercel will build and deploy automatically
   - You'll see a progress bar
   - When complete, you get a public URL like: `https://eob-dashboard.vercel.app`

### Option B: Via Vercel CLI

```bash
# Install Vercel CLI globally
npm install -g vercel

# From project directory
vercel

# Follow the prompts:
# - Log in with GitHub
# - Select your project
# - Select scope (your name)
# - Link to existing project? (first time = no)

# After first deploy, future deploys:
vercel --prod
```

---

## Step 4: Access Your Dashboard

Your dashboard is now live! 

- **Dashboard URL**: `https://eob-dashboard.vercel.app` (or your custom domain)
- **Upload files**: Works exactly like local version
- **Charts & tables**: All features functional

---

## Important Notes

### ⚠️ Data Storage on Vercel

**Current Setup: Session Storage Only**
- ✅ Data displays during your session
- ✅ Upload files and use dashboard normally
- ❌ Data resets when you reload the page
- ❌ Data clears on server restart/redeployment

**Why?** Vercel serverless functions don't have persistent file storage. Use one of these solutions:

**Option 1: Browser Storage (Free)**
```javascript
// Data persists in browser's localStorage
localStorage.setItem('manualData', JSON.stringify(data));
```

**Option 2: MongoDB Atlas (Free Tier)**
- 512MB free database
- Easy integration with Node.js
- See "Optional: Add Database" below

**Option 3: Vercel Postgres (Paid)**
- Enterprise-grade database
- Best for production use

---

## Optional: Add MongoDB for Persistent Storage

### Step 1: Create MongoDB Account
1. Go to https://www.mongodb.com/cloud/atlas
2. Click "Create an Account"
3. Sign up with email
4. Create a free cluster

### Step 2: Get Connection String
1. In MongoDB Atlas, go to "Connect"
2. Copy your connection string: `mongodb+srv://username:password@...`
3. Keep this safe!

### Step 3: Update server.js
```javascript
// At top of server.js, add:
const mongoose = require('mongoose');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch(err => console.error('❌ MongoDB Error:', err));
```

### Step 4: Install Mongoose
```bash
npm install mongoose
git add .
git commit -m "Add MongoDB support"
git push
```

### Step 5: Add Environment Variable to Vercel
1. Go to your Vercel project dashboard
2. Click "Settings"
3. Go to "Environment Variables"
4. Add new variable:
   - **Name**: `MONGODB_URI`
   - **Value**: Your MongoDB connection string
5. Click "Save"
6. Vercel will auto-redeploy

---

## Troubleshooting

### Deployment Failed

**Check Logs:**
1. Go to Vercel dashboard
2. Click your project
3. Click "Deployments"
4. Click most recent deployment
5. Click "Logs" to see errors

**Common Errors:**
- `Cannot find module 'express'` - Dependencies not installed
- `Port already in use` - Vercel manages ports automatically
- `File not found` - Check `.vercelignore` isn't excluding needed files

### Dashboard Shows Blank Page

**Solutions:**
1. Press F12 to open browser console
2. Look for error messages
3. Check "Network" tab for failed requests
4. Ensure all files uploaded correctly

### Upload Not Working

**Solutions:**
1. Verify file is correct .xlsx format
2. Check Excel headers match exactly (case-sensitive)
3. Keep file under 50MB
4. Try different browser
5. Check browser console (F12) for errors

---

## Custom Domain (Optional)

### Add Your Domain

1. **In Vercel Dashboard:**
   - Go to your project
   - Click "Settings"
   - Click "Domains"
   - Enter your domain name
   - Follow DNS instructions

2. **Update DNS Records**
   - Go to your domain provider (GoDaddy, Namecheap, etc.)
   - Add CNAME record pointing to Vercel
   - Wait 24 hours for propagation

### Example DNS Setup
| Type | Name | Value |
|------|------|-------|
| CNAME | www | eob-dashboard.vercel.app |
| A | @ | 76.76.19.21 |

---

## Monitoring & Logs

### View Real-Time Logs
1. Go to Vercel dashboard
2. Click your project
3. Click "Logs" or "Functions"
4. See request logs in real-time

### Performance Analytics
1. Click "Analytics" tab
2. View request count, latency, errors
3. Monitor bandwidth usage

---

## Update Your Project

### Make Changes
```bash
# Edit files locally
# Example: Update styles in public/css/styles.css

git add .
git commit -m "Update dashboard styling"
git push origin main
```

### Automatic Redeployment
- Vercel automatically detects changes
- Rebuilds and redeploys within 1-2 minutes
- New version live at your URL

---

## Local Development with Vercel

### Test Locally Before Pushing

```bash
# Install Vercel CLI
npm install -g vercel

# Run locally with Vercel environment
vercel dev

# Open http://localhost:3000
```

---

## Pricing & Limits

| Feature | Free Tier | Paid Plans |
|---------|-----------|-----------|
| Deployments/month | Unlimited | Unlimited |
| Serverless functions | 100/month | 1000/month |
| Data transfer | 100GB/month | 1TB/month |
| build minutes | 6000/month | Unlimited |
| Custom domains | 1 | 10+ |
| Team members | 1 | Unlimited |

**For EOB Dashboard:** Free tier is sufficient!

---

## Next Steps

1. **Deploy:** Follow Step 2-4 above
2. **Test:** Upload sample Excel files
3. **Share:** Send your URL to others
4. **Customize:** Update colors/logo (changes auto-deploy)
5. **Upgrade:** Add database when needed

---

## Support

**Vercel Help:**
- Documentation: https://vercel.com/docs
- Support: https://vercel.com/support
- Status: https://status.vercel.com

**For Code Issues:**
- Check ARCHITECTURE.md for system design
- Check server.js for backend logic
- Check public/js/app.js for frontend logic

---

**Last Updated:** March 2026  
**Status:** Ready for Production Deployment
