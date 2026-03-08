/**
 * EOB Dashboard Application
 * 3-Tier Architecture: Frontend (this file) - Backend (server.js) - Data Layer (JSON persistence)
 */

const app = {
  // State
  state: {
    manualData: [],
    autoData: [],
    currentDateFilter: null,
    currentManualTableData: [],
    currentAutoTableData: [],
  },

  // Chart instances
  charts: {
    trendChart: null,
    payorChart: null,
  },

  // Initialize
  init() {
    console.log('🚀 Initializing EOB Dashboard...');
    this.attachEventListeners();
    this.loadDashboardStatus();
  },

  // Attach event listeners
  attachEventListeners() {
    document.getElementById('manualInput').addEventListener('change', (e) => this.handleManualFileUpload(e));
    document.getElementById('autoInput').addEventListener('change', (e) => this.handleAutoFileUpload(e));
    document.getElementById('dateFilter').addEventListener('change', (e) => this.updateDashboardByDate(e.target.value));
    document.getElementById('manualTableSearch').addEventListener('input', (e) => this.filterManualTable(e));
    document.getElementById('autoTableSearch').addEventListener('input', (e) => this.filterAutoTable(e));
  },

  // Load dashboard status
  async loadDashboardStatus() {
    try {
      const response = await fetch('/api/status');
      const status = await response.json();
      
      if (status.dataLoaded) {
        await this.refreshDates();
      }
    } catch (error) {
      console.error('Error loading status:', error);
    }
  },

  // Handle manual file upload
  async handleManualFileUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('/api/upload/manual', {
        method: 'POST',
        body: formData
      });

      const result = await response.json();
      
      if (!response.ok) {
        this.showError(result.error || 'Error uploading manual file');
        return;
      }

      console.log('✓ Manual file uploaded:', result);
      await this.refreshDates();
      this.showSuccess(`Manual file uploaded successfully (${result.count} records)`);
    } catch (error) {
      console.error('Error uploading manual file:', error);
      this.showError('Error uploading manual file');
    }

    event.target.value = '';
  },

  // Handle auto file upload
  async handleAutoFileUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('/api/upload/auto', {
        method: 'POST',
        body: formData
      });

      const result = await response.json();
      
      if (!response.ok) {
        this.showError(result.error || 'Error uploading auto file');
        return;
      }

      console.log('✓ Auto file uploaded:', result);
      await this.refreshDates();
      this.showSuccess(`Auto file uploaded successfully (${result.count} records)`);
    } catch (error) {
      console.error('Error uploading auto file:', error);
      this.showError('Error uploading auto file');
    }

    event.target.value = '';
  },

  // Refresh available dates
  async refreshDates() {
    try {
      const response = await fetch('/api/dates');
      const dates = await response.json();

      if (dates.length === 0) {
        console.warn('No data available');
        return;
      }

      this.showDashboard();
      this.populateDateFilter(dates);
      
      // Set first date as selected
      const dateFilterEl = document.getElementById('dateFilter');
      if (dateFilterEl.options.length > 0) {
        this.updateDashboardByDate(dateFilterEl.value);
      }
    } catch (error) {
      console.error('Error refreshing dates:', error);
    }
  },

  // Populate date filter dropdown
  populateDateFilter(dates) {
    const dateFilterEl = document.getElementById('dateFilter');
    const currentValue = dateFilterEl.value;
    
    dateFilterEl.innerHTML = dates.map(d => `<option value="${d}">${d}</option>`).join('');
    
    if (dates.includes(currentValue)) {
      dateFilterEl.value = currentValue;
    }
  },

  // Show dashboard
  showDashboard() {
    document.getElementById('upload-area').classList.add('hidden');
    document.getElementById('dashboard-content').classList.remove('hidden');
    document.getElementById('header-actions').classList.remove('hidden');
    document.getElementById('dateFilter').classList.remove('hidden');
  },

  // Update dashboard by selected date
  async updateDashboardByDate(dateStr) {
    console.log(`📅 Updating dashboard for date: ${dateStr}`);
    this.state.currentDateFilter = dateStr;

    // Fetch manual data
    const manualResponse = await fetch(`/api/manual/${dateStr}`);
    const manualData = await manualResponse.json();

    // Fetch auto data
    const autoResponse = await fetch(`/api/auto/${dateStr}`);
    const autoData = await autoResponse.json();

    // Update KPIs
    this.updateKPIs(manualData.kpis || {});

    // Update charts
    await this.loadAndRenderTrendChart();
    this.renderPayorChart(manualData.payorCounts || {});

    // Update tables
    this.state.currentManualTableData = manualData.tableData || [];
    this.state.currentAutoTableData = autoData.tableData || [];
    
    this.filterManualTable({ target: { value: '' } });
    this.filterAutoTable({ target: { value: '' } });
  },

  // Update KPIs
  updateKPIs(kpis) {
    document.getElementById('kpi-eobs').innerText = (kpis.eobs || 0).toLocaleString();
    document.getElementById('kpi-claims').innerText = (kpis.claims || 0).toLocaleString();
    document.getElementById('kpi-agents').innerText = (kpis.agents || 0).toLocaleString();
  },

  // Load and render trend chart
  async loadAndRenderTrendChart() {
    try {
      const response = await fetch('/api/trend');
      const trendData = await response.json();
      this.renderTrendChart(trendData);
    } catch (error) {
      console.error('Error loading trend data:', error);
    }
  },

  // Render trend chart
  renderTrendChart(data) {
    const ctx = document.getElementById('trendChart').getContext('2d');
    
    if (this.charts.trendChart) {
      this.charts.trendChart.destroy();
    }

    this.charts.trendChart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: data.labels || [],
        datasets: data.datasets || []
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: true,
            position: 'top',
            labels: {
              boxWidth: 10,
              font: { size: 10 }
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: { stepSize: 1, color: '#94a3b8' },
            grid: { borderDash: [4, 4] }
          },
          x: {
            ticks: { color: '#64748b', font: { size: 10 } },
            grid: { display: false }
          }
        }
      }
    });
  },

  // Render payor chart
  renderPayorChart(payorCounts) {
    const ctx = document.getElementById('payorChart').getContext('2d');
    
    if (this.charts.payorChart) {
      this.charts.payorChart.destroy();
    }

    this.charts.payorChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: Object.keys(payorCounts),
        datasets: [{
          label: 'EOBs',
          data: Object.values(payorCounts),
          backgroundColor: '#64748b',
          borderRadius: 4,
          barThickness: 35,
          maxBarThickness: 50
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
        },
        scales: {
          y: {
            beginAtZero: true,
            ticks: { stepSize: 1, color: '#94a3b8' },
            grid: { borderDash: [4, 4] }
          },
          x: {
            ticks: { color: '#64748b', font: { size: 10 } },
            grid: { display: false }
          }
        }
      }
    });
  },

  // Filter manual table
  filterManualTable(event) {
    const term = (event.target.value || '').toLowerCase();
    const filtered = this.state.currentManualTableData.filter(item =>
      item.source.toLowerCase().includes(term) || item.payor.toLowerCase().includes(term)
    );

    const tbody = document.getElementById('manual-table-body');
    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="4" class="text-center py-4 text-slate-500">No matching records found.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered.map(item => `
      <tr class="hover:bg-slate-50 transition-colors border-b border-slate-50">
        <td class="px-6 py-3.5 text-slate-500 font-medium">${this.escapeHtml(item.source)}</td>
        <td class="px-6 py-3.5 font-semibold text-slate-700">${this.escapeHtml(item.payor)}</td>
        <td class="px-6 py-3.5 text-center"><span class="text-slate-700 font-bold">${item.eobCount}</span></td>
        <td class="px-6 py-3.5 text-center"><span class="bg-slate-100 text-slate-600 px-3 py-1 rounded text-xs font-bold">${item.claimCount}</span></td>
      </tr>
    `).join('');
  },

  // Filter auto table
  filterAutoTable(event) {
    const term = (event.target.value || '').toLowerCase();
    const filtered = this.state.currentAutoTableData.filter(item =>
      item.payor.toLowerCase().includes(term) || item.category.toLowerCase().includes(term)
    );

    const tbody = document.getElementById('auto-table-body');
    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="4" class="text-center py-4 text-slate-500">No matching records found.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered.map(item => `
      <tr class="hover:bg-blue-50/30 transition-colors border-b border-blue-50">
        <td class="px-6 py-3.5 text-slate-500 font-medium">${this.escapeHtml(item.source)}</td>
        <td class="px-6 py-3.5 font-semibold text-blue-900">${this.escapeHtml(item.payor)}</td>
        <td class="px-6 py-3.5 text-slate-600">${this.escapeHtml(item.category)}</td>
        <td class="px-6 py-3.5 text-center"><span class="bg-blue-100 text-blue-700 px-3 py-1 rounded text-xs font-bold">${item.count}</span></td>
      </tr>
    `).join('');
  },

  // Export to PDF
  async exportPDF() {
    const dateStr = document.getElementById('dateFilter').value || 'Report';
    const element = document.getElementById('pdf-wrapper');

    document.body.classList.add('exporting-pdf');

    const opt = {
      margin: [0.4, 0.4, 0.4, 0.4],
      filename: `Proactive_EOB_Extraction_${dateStr}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, allowTaint: true, logging: false },
      jsPDF: { unit: 'in', format: 'a4', orientation: 'landscape' },
      pagebreak: { mode: 'css', avoid: ['.avoid-break', 'tr'] }
    };

    let isExporting = true;
    const restoreUI = () => {
      if (isExporting) {
        document.body.classList.remove('exporting-pdf');
        isExporting = false;
      }
    };

    try {
      await html2pdf().set(opt).from(element).save();
      restoreUI();
      this.showSuccess('PDF exported successfully');
    } catch (error) {
      console.error('PDF Export Failed:', error);
      this.showError('PDF export failed. Please try again.');
      restoreUI();
    }

    setTimeout(restoreUI, 5000);
  },

  // Show error message
  showError(message) {
    const errorEl = document.getElementById('error-msg');
    errorEl.innerText = message;
    errorEl.classList.remove('hidden');
    setTimeout(() => {
      errorEl.classList.add('hidden');
    }, 5000);
  },

  // Show success message
  showSuccess(message) {
    console.log('✓', message);
    // Could add a toast notification here
  },

  // Escape HTML to prevent XSS
  escapeHtml(text) {
    if (!text) return '';
    const map = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
  }
};

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  app.init();
});
