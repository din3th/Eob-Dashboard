# 3-Tier Architecture Documentation

## Architecture Overview

This EOB Dashboard implements a classic 3-tier architecture for separation of concerns and scalability.

### Tier 1: Frontend (Presentation Layer)
**Location**: `public/`

**Technologies**:
- HTML5 for structure
- CSS3 with Tailwind CSS for styling
- Vanilla JavaScript (ES6+)
- Chart.js for data visualization
- html2pdf.js for PDF generation

**Responsibilities**:
- User interface rendering
- User interaction handling
- Client-side form validation
- Data presentation and visualization
- PDF export functionality
- Real-time table filtering and search

**Key Files**:
- `index.html`: Main UI structure
- `js/app.js`: Application logic and state management
- `css/styles.css`: Custom styling and responsive design

---

### Tier 2: Backend API (Business Layer)
**Location**: `server.js`

**Technologies**:
- Node.js runtime
- Express.js framework
- Multer for file uploads
- XLSX for Excel processing
- CORS middleware for cross-origin requests

**Responsibilities**:
- RESTful API endpoint management
- File upload and validation
- Data processing and aggregation
- Business logic implementation
- Data format normalization
- Error handling and logging

**Key Features**:
- 10+ API endpoints for data operations
- File validation and error reporting
- In-memory data caching
- Concurrent request handling

**API Endpoints**:
```
POST   /api/upload/manual      - Upload manual master file
POST   /api/upload/auto        - Upload automation summary file
GET    /api/dates              - Get available dates
GET    /api/manual/:date       - Get manual data for date
GET    /api/auto/:date         - Get automation data for date
GET    /api/trend              - Get trend data
GET    /api/status             - Get dashboard status
POST   /api/clear              - Clear all data
```

---

### Tier 3: Data Layer (Persistence Layer)
**Location**: `data/`

**Technologies**:
- JSON file format
- File system API
- In-memory data structures

**Responsibilities**:
- Persistent data storage
- Data retrieval for consistency
- Data integrity maintenance

**Data Files**:
- `manual.json`: Processed manual records
- `auto.json`: Processed automation records

**Data Format**:
```json
[
  {
    "Extracted date": "2024-01-15",
    "Check Number": "CHK123",
    "Payor Name": "Blue Cross",
    "Claim Number": "CLM456",
    "Extracted Source": "Availity",
    "Extracted By": "Agent001",
    "_normalizedDate": "2024-01-15"
  }
]
```

---

## Data Flow Diagram

### File Upload Process

```
┌─────────────────────────────────────────────────────────────┐
│                      FRONTEND                               │
│          User clicks "Upload Manual File"                   │
└────────────────────┬────────────────────────────────────────┘
                     │
                     │ File selected via input
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│                      FRONTEND                               │
│          FormData with file created                         │
│          POST /api/upload/manual                            │
└────────────────────┬────────────────────────────────────────┘
                     │
                     │ HTTP POST request
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│                      BACKEND                                │
│          Multer middleware intercepts                       │
│          File loaded into memory buffer                     │
└────────────────────┬────────────────────────────────────────┘
                     │
                     │ Buffer passed to handler
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│                      BACKEND                                │
│          XLSX.read() parses Excel file                      │
│          Headers validated                                  │
│          Dates normalized with formatDate()                 │
└────────────────────┬────────────────────────────────────────┘
                     │
                     │ Processed data
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│                   DATA LAYER                                │
│          Data stored in manualData array                    │
│          Persisted to manual.json                           │
└────────────────────┬────────────────────────────────────────┘
                     │
                     │ Success response
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│                      FRONTEND                               │
│          { message, count } received                        │
│          showSuccess() called                               │
│          refreshDates() triggered                           │
│          Dashboard displayed                                │
└─────────────────────────────────────────────────────────────┘
```

### Dashboard Rendering Process

```
┌──────────────────────────────────────────────────────────┐
│              FRONTEND - User selects date                │
│        from dropdown: "2024-01-15"                       │
└────────────────────┬─────────────────────────────────────┘
                     │
                     │ onChange event
                     │
                     ▼
┌──────────────────────────────────────────────────────────┐
│           FRONTEND - updateDashboardByDate()             │
│        Calls multiple API endpoints                      │
└────────────────────┬─────────────────────────────────────┘
                     │
         ┌───────────┼───────────┐
         │           │           │
         ▼           ▼           ▼
    /api/manual   /api/auto   /api/trend
    /:2024-01-15  /:2024-01-15
         │           │           │
         └───────────┼───────────┘
                     │
                     ▼
┌──────────────────────────────────────────────────────────┐
│         BACKEND - Processes each request                 │
│    Filters data, aggregates, calculates KPIs             │
│         Returns filtered results                         │
└────────────────────┬─────────────────────────────────────┘
                     │
         ┌───────────┼───────────┐
         │           │           │
         ▼           ▼           ▼
      KPIs       Payor Chart   Table Data
      Counts     Aggregate     Formatted
         │           │           │
         └───────────┼───────────┘
                     │
                     ▼
┌──────────────────────────────────────────────────────────┐
│         FRONTEND - Renders Dashboard                     │
│    • Updates KPI displays                                │
│    • Destroys old charts                                 │
│    • Creates new Chart.js instances                      │
│    • Populates HTML tables                               │
│    • Enables filtering functionality                     │
└──────────────────────────────────────────────────────────┘
```

---

## State Management

### Frontend State (app.state)
```javascript
{
  manualData: [],              // Original manual records
  autoData: [],                // Original auto records
  currentDateFilter: null,     // Selected date
  currentManualTableData: [],  // Filtered manual tabular data
  currentAutoTableData: [],    // Filtered auto tabular data
}
```

### Backend State (in-memory)
```javascript
{
  manualData: [],              // Array of normalized manual records
  autoData: [],                // Array of normalized auto records
}
```

---

## Error Handling Strategy

### Frontend Error Handling
```javascript
try {
  const response = await fetch(endpoint);
  if (!response.ok) {
    showError(result.error);
    return;
  }
  // Process success
} catch (error) {
  console.error('Error:', error);
  showError('User-friendly message');
}
```

### Backend Error Handling
```javascript
app.post('/api/upload/manual', upload.single('file'), (req, res) => {
  try {
    // Validation checks
    if (!req.file) return res.status(400).json({ error: 'No file' });
    
    // Processing
    const result = processFile(req.file);
    
    // Success
    res.json({ message: 'Success', count: result.length });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: 'Processing error' });
  }
});
```

---

## Performance Optimizations

### 1. In-Memory Caching
- Data loaded once on startup from JSON files
- Subsequent queries served from memory
- Reduces disk I/O operations

### 2. Lazy Chart Rendering
- Charts only rendered when needed
- Old chart instances destroyed before creating new ones
- Prevents memory leaks

### 3. Client-Side Filtering
- Table filters done on frontend
- No API calls needed for search
- Instant user feedback

### 4. Efficient Data Aggregation
- Backend uses Maps for O(1) lookups
- Reduces unnecessary iterations
- Handles large datasets efficiently

---

## Security Considerations

### Input Validation
- File upload validation
- Excel header validation
- Data type checking

### XSS Prevention
- HTML escaping in frontend (`escapeHtml()`)
- Prevents malicious script injection

### CORS Configuration
- Restricts cross-origin requests
- Configurable for production

### File Upload Security
- Memory-based processing (no temp files)
- File type validation
- Size limits via multer configuration

---

## Scalability Recommendations

### For Growth > 100K Records

**Migrate to Database**:
- MongoDB: Document-based, flexible schema
- PostgreSQL: Relational, structured data
- MySQL: Simple, widely supported

**Code Changes**:
```javascript
// Replace file operations with queries
const records = await db.collection('manual').find({
  _normalizedDate: dateStr
}).toArray();
```

### Load Balancing
- Deploy multiple backend instances
- Use nginx or HAProxy
- Implement session management

### Caching Layer
- Redis for frequently accessed data
- Reduces database load
- Improves response times

---

## Testing Strategy

### Unit Tests
- Data validation functions
- Date formatting logic
- Data aggregation algorithms

### Integration Tests
- File upload workflow
- API endpoint functionality
- Data persistence

### E2E Tests
- Complete user workflows
- Chart rendering
- PDF export

---

## Deployment

### Production Checklist
- [ ] Environment variables configured
- [ ] Error logging enabled
- [ ] Database backup strategy
- [ ] CORS settings appropriate
- [ ] File upload limits set
- [ ] Rate limiting implemented
- [ ] HTTPS enabled
- [ ] Security headers added

### Docker Deployment
```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

---

## Maintenance

### Regular Tasks
- Monitor disk space (data/ folder)
- Review error logs
- Check API response times
- Validate data integrity

### Backup Strategy
- Daily JSON file backups
- Archive in cloud storage
- Test restore procedures

---

## Future Enhancements

### Immediate (v1.1)
- [ ] Login/authentication
- [ ] User roles and permissions
- [ ] Audit logging

### Short-term (v1.2)
- [ ] Database migration
- [ ] Advanced filtering UI
- [ ] Email notifications
- [ ] Scheduled reports

### Long-term (v2.0)
- [ ] Real-time collaboration
- [ ] Mobile app
- [ ] API marketplace
- [ ] Custom dashboards

---

**Architecture Version**: 1.0  
**Last Updated**: 2024  
**Status**: Production Ready
