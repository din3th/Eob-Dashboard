# EOB Chases Dashboard - 3-Tier Architecture

A comprehensive interactive dashboard for processing and analyzing EOB (Explanation of Benefits) and ERA (Electronic Remittance Advice) data with a modern 3-tier architecture.

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    TIER 1: FRONTEND                         │
│  (HTML, CSS, JavaScript - public/index.html, public/js/)   │
│  - Interactive UI with charts and tables                   │
│  - File upload functionality                               │
│  - Real-time data filtering and searching                  │
│  - PDF export capability                                   │
└──────────────────┬──────────────────────────────────────────┘
                   │ HTTP/REST APIs
┌──────────────────▼──────────────────────────────────────────┐
│                 TIER 2: BACKEND API                         │
│              (Express.js - server.js)                       │
│  - RESTful API endpoints                                   │
│  - Data validation and processing                          │
│  - File upload handling (Multer)                           │
│  - Business logic implementation                           │
└──────────────────┬──────────────────────────────────────────┘
                   │ JSON Serialization
┌──────────────────▼──────────────────────────────────────────┐
│              TIER 3: DATA LAYER                             │
│         (JSON File Persistence - data/)                     │
│  - Manual data (manual.json)                               │
│  - Automation data (auto.json)                             │
│  - In-memory caching for performance                       │
└─────────────────────────────────────────────────────────────┘
```

## Project Structure

```
EOB Chases Dashboard/
├── server.js                 # Backend Express server
├── package.json             # Node.js dependencies
├── data/                    # Data persistence layer
│   ├── manual.json         # Manual records
│   └── auto.json           # Automation records
├── public/                  # Frontend files
│   ├── index.html          # Main dashboard UI
│   ├── js/
│   │   └── app.js          # Application logic
│   └── css/
│       └── styles.css      # Styling
└── README.md               # This file
```

## Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- npm (comes with Node.js)

### Installation Steps

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start the Server**
   ```bash
   npm start
   ```
   Or for development with auto-reload:
   ```bash
   npm run dev
   ```

3. **Access Dashboard**
   Open your browser and navigate to:
   ```
   http://localhost:3000
   ```

## Features

### 📊 Dashboard Capabilities

- **KPI Metrics**: Real-time display of EOBs, Claims, and Agents
- **Trend Charts**: Historical manual extraction trends by source
- **Payor Distribution**: Visual breakdown of payors for selected date
- **Data Tables**: Detailed records with search/filter capabilities
- **PDF Export**: Generate professional reports with all dashboard data

### 📁 File Upload

#### Manual Master File (.xlsx)
Required columns:
- Extracted date
- Check Number
- Payor Name
- Claim Number
- Extracted Source
- Extracted By

#### Automation Summary File (.xlsx)
Required columns:
- Source
- Payor
- Category
- Count
- Extraction Date

### 🔍 Data Processing

- Automatic date normalization (handles Excel dates, text dates, etc.)
- Data validation with meaningful error messages
- Deduplication and aggregation
- Real-time data persistence to JSON files

## API Endpoints

### Upload Endpoints

**POST** `/api/upload/manual`
- Upload manual master file
- Response: `{ message, count }`

**POST** `/api/upload/auto`
- Upload automation summary file
- Response: `{ message, count }`

### Query Endpoints

**GET** `/api/dates`
- Get all available dates in the database
- Response: `[date1, date2, ...]`

**GET** `/api/manual/:date`
- Get manual data for specific date
- Response: `{ kpis, payorCounts, tableData }`

**GET** `/api/auto/:date`
- Get automation data for specific date
- Response: `{ tableData }`

**GET** `/api/trend`
- Get trend data for all dates
- Response: `{ labels, datasets }`

**GET** `/api/status`
- Get dashboard status
- Response: `{ manualRecords, autoRecords, dataLoaded }`

### Admin Endpoints

**POST** `/api/clear`
- Clear all data from the system
- Response: `{ message }`

## Data Flow

### 1. File Upload Flow
```
User selects file
    ↓
File sent to backend via FormData
    ↓
Express multer processes in-memory
    ↓
XLSX library parses Excel file
    ↓
Backend validates headers
    ↓
Data normalized and filtered
    ↓
Stored in memory + persisted to JSON
    ↓
Frontend notified with record count
```

### 2. Dashboard Rendering Flow
```
User selects date from dropdown
    ↓
Frontend fetches manual/:date API
    ↓
Backend processes and aggregates data
    ↓
Returns KPIs, payor counts, table data
    ↓
Frontend renders charts and tables
    ↓
Trend chart fetched separately
    ↓
All visualizations updated
```

## Configuration

### Server Port
Default: `3000`
Override with environment variable:
```bash
PORT=8080 npm start
```

### Data Persistence
- Data is stored in `data/` directory
- Files are created automatically on first upload
- JSON format for easy inspection and debugging

## Usage Examples

### Uploading Data

1. Click **"+ Load Manual"** button
2. Select your manual master file (.xlsx)
3. Click **"+ Load Auto"** button  
4. Select your automation summary file (.xlsx)
5. Dashboard loads with available dates

### Filtering & Searching

- Use date dropdown to view specific dates
- Use search boxes in tables to filter records
- Search is case-insensitive and partial-match enabled

### Exporting Reports

1. Select desired date from dropdown
2. Click **"Export PDF"** button
3. PDF downloads with current dashboard view

## Development

### Adding New Features

#### Adding a New API Endpoint

1. Define the route in `server.js`:
   ```javascript
   app.get('/api/newfeature', (req, res) => {
       // Your logic here
       res.json(result);
   });
   ```

2. Call from frontend in `public/js/app.js`:
   ```javascript
   const response = await fetch('/api/newfeature');
   const data = await response.json();
   ```

#### Modifying Data Processing

Edit the relevant processing function in `server.js` and restart the server.

### Error Handling

- All API errors return appropriate HTTP status codes
- Frontend shows user-friendly error messages
- Server logs errors to console for debugging

## Testing

### File Format Validation

Test files must have:
- Correct headers (exact column names)
- Valid date formats
- Numeric values for counts

### Sample Test Data

Create test Excel files with required columns and upload via the dashboard.

## Performance Considerations

- Data loaded into memory for fast access
- JSON persistence for recovery
- Optimal for datasets up to 100k records
- For larger datasets, consider migrating to a database

## Browser Compatibility

- Chrome/Chromium (v90+)
- Firefox (v88+)
- Safari (v14+)
- Edge (v90+)

## Troubleshooting

### "Port 3000 is already in use"
```bash
# Use a different port
PORT=3001 npm start
```

### Missing columns error
- Verify Excel headers match exactly (case-sensitive)
- Check for extra spaces in column names

### PDF export not working
- Check browser console for errors
- Ensure JavaScript is enabled
- Try a different browser

## Dependencies

- **express**: Web framework
- **multer**: File upload handling
- **xlsx**: Excel file processing
- **cors**: Cross-origin resource sharing
- **chart.js**: Data visualization
- **html2pdf**: PDF generation (frontend)
- **tailwindcss**: Styling (frontend)

## Future Enhancements

- [ ] Database integration (MongoDB, PostgreSQL)
- [ ] User authentication
- [ ] Data export to multiple formats (CSV, Excel)
- [ ] Advanced filtering and segmentation
- [ ] Real-time data updates via WebSocket
- [ ] Multi-file batch processing
- [ ] Email report generation
- [ ] Dashboard customization options

## License

Proprietary - Natera Inc.

## Support

For issues or feature requests, contact the development team.

---

**Version**: 1.0.0  
**Last Updated**: 2024  
**Architecture**: 3-Tier (Frontend, Backend, Data Layer)
