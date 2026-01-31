import React, { useState, useEffect } from 'react';
import TicketStorage from '../utils/ticketStorage';
import FileStorage from '../utils/fileStorage';

const DataViewer = () => {
  const [tickets, setTickets] = useState([]);
  const [agentStats, setAgentStats] = useState({});
  const [showRawData, setShowRawData] = useState(false);
  const [showBackups, setShowBackups] = useState(false);
  const [storageInfo, setStorageInfo] = useState({});
  const [backups, setBackups] = useState([]);
  const ticketStorage = new TicketStorage();
  const fileStorage = new FileStorage();

  useEffect(() => {
    loadData();
    loadBackups();
  }, []);

  const loadData = () => {
    const loadedTickets = ticketStorage.loadTickets();
    const loadedStats = ticketStorage.loadAgentStats();
    
    setTickets(loadedTickets);
    setAgentStats(loadedStats);
    
    // Calculate storage info
    const ticketsSize = JSON.stringify(loadedTickets).length;
    const statsSize = JSON.stringify(loadedStats).length;
    const totalSize = ticketsSize + statsSize;
    
    setStorageInfo({
      ticketCount: loadedTickets.length,
      ticketsSize: (ticketsSize / 1024).toFixed(2) + ' KB',
      statsSize: (statsSize / 1024).toFixed(2) + ' KB',
      totalSize: (totalSize / 1024).toFixed(2) + ' KB',
      storageUsed: ((totalSize / (5 * 1024 * 1024)) * 100).toFixed(2) + '%' // Assuming 5MB localStorage limit
    });
  };

  const clearAllData = () => {
    if (window.confirm('Are you sure you want to clear ALL stored data? This cannot be undone.')) {
      localStorage.removeItem('supplychain_tickets');
      localStorage.removeItem('supplychain_agent_stats');
      loadData();
      alert('All data cleared successfully!');
    }
  };

  const downloadData = () => {
    const exportData = {
      exportDate: new Date().toISOString(),
      tickets: tickets,
      agentStats: agentStats,
      storageInfo: storageInfo
    };
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `supplychain_data_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const loadBackups = () => {
    const availableBackups = fileStorage.listBackups();
    setBackups(availableBackups);
  };

  const createBackup = async () => {
    const result = await fileStorage.autoBackup(tickets, agentStats);
    if (result.success) {
      alert(`Backup created successfully! Location: ${result.location || 'localStorage'}`);
      loadBackups();
    } else {
      alert(`Backup failed: ${result.error}`);
    }
  };

  const restoreBackup = (backupKey) => {
    if (window.confirm('Are you sure you want to restore this backup? Current data will be overwritten.')) {
      const result = fileStorage.restoreFromBackup(backupKey);
      if (result.success) {
        loadData();
        alert('Backup restored successfully!');
      } else {
        alert(`Restore failed: ${result.error}`);
      }
    }
  };

  const importData = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const importedData = JSON.parse(e.target.result);
        
        // Handle different import formats
        let tickets = null;
        let agentStats = null;
        
        if (importedData.data) {
          // New export format
          tickets = importedData.data.tickets;
          agentStats = importedData.data.agentStats;
        } else {
          // Legacy format
          tickets = importedData.tickets;
          agentStats = importedData.agentStats;
        }
        
        if (tickets) {
          localStorage.setItem('supplychain_tickets', JSON.stringify(tickets));
        }
        
        if (agentStats) {
          localStorage.setItem('supplychain_agent_stats', JSON.stringify(agentStats));
        }
        
        loadData();
        alert('Data imported successfully!');
      } catch (error) {
        alert('Error importing data: ' + error.message);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="card">
      <h3>🗄️ Data Storage Viewer</h3>
      
      {/* Storage Information */}
      <div style={{ 
        background: '#f8f9fa', 
        padding: '16px', 
        borderRadius: '8px', 
        marginBottom: '20px' 
      }}>
        <h4>📊 Storage Information</h4>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '12px' }}>
          <div>
            <strong>Location:</strong><br />
            Browser localStorage
          </div>
          <div>
            <strong>Tickets:</strong><br />
            {storageInfo.ticketCount} records
          </div>
          <div>
            <strong>Data Size:</strong><br />
            {storageInfo.totalSize}
          </div>
          <div>
            <strong>Storage Used:</strong><br />
            {storageInfo.storageUsed}
          </div>
        </div>
        
        <div style={{ marginTop: '12px', fontSize: '0.9rem', color: '#666' }}>
          <strong>Storage Keys:</strong>
          <ul style={{ margin: '8px 0', paddingLeft: '20px' }}>
            <li><code>supplychain_tickets</code> - All ticket data ({storageInfo.ticketsSize})</li>
            <li><code>supplychain_agent_stats</code> - Agent performance data ({storageInfo.statsSize})</li>
          </ul>
        </div>
      </div>

      {/* Data Management Actions */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <button className="btn btn-primary" onClick={loadData}>
          🔄 Refresh Data
        </button>
        <button className="btn btn-success" onClick={downloadData}>
          💾 Export Data
        </button>
        <label className="btn btn-secondary" style={{ cursor: 'pointer' }}>
          📁 Import Data
          <input
            type="file"
            accept=".json"
            onChange={importData}
            style={{ display: 'none' }}
          />
        </label>
        <button className="btn btn-danger" onClick={clearAllData}>
          🗑️ Clear All Data
        </button>
        <button 
          className="btn btn-secondary" 
          onClick={() => setShowRawData(!showRawData)}
        >
          {showRawData ? '👁️ Hide Raw Data' : '🔍 Show Raw Data'}
        </button>
        <button 
          className="btn btn-warning" 
          onClick={createBackup}
        >
          💾 Create Backup
        </button>
        <button 
          className="btn btn-secondary" 
          onClick={() => setShowBackups(!showBackups)}
        >
          📋 {showBackups ? 'Hide' : 'Show'} Backups ({backups.length})
        </button>
      </div>

      {/* Data Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '20px' }}>
        <div className="card" style={{ padding: '16px', margin: 0 }}>
          <h5>🎫 Tickets Summary</h5>
          <div style={{ fontSize: '0.9rem' }}>
            <div>Total: {tickets.length}</div>
            <div>Open: {tickets.filter(t => t.status === 'OPEN').length}</div>
            <div>Processing: {tickets.filter(t => t.status === 'IN_PROGRESS').length}</div>
            <div>Resolved: {tickets.filter(t => t.status === 'RESOLVED').length}</div>
          </div>
        </div>
        
        <div className="card" style={{ padding: '16px', margin: 0 }}>
          <h5>🤖 Agent Statistics</h5>
          <div style={{ fontSize: '0.9rem' }}>
            <div>Tasks Completed: {agentStats.tasksCompleted || 0}</div>
            <div>Success Rate: {((agentStats.successRate || 0) * 100).toFixed(1)}%</div>
            <div>Avg Resolution: {agentStats.averageResolutionTime ? `${(agentStats.averageResolutionTime / 1000).toFixed(1)}s` : 'N/A'}</div>
          </div>
        </div>
      </div>

      {/* Backup Management */}
      {showBackups && (
        <div style={{ marginBottom: '20px' }}>
          <h4>💾 Backup Management</h4>
          
          {backups.length === 0 ? (
            <div style={{ 
              background: '#f8f9fa', 
              padding: '16px', 
              borderRadius: '8px', 
              textAlign: 'center',
              color: '#6c757d'
            }}>
              No backups available. Create your first backup above.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {backups.map((backup, index) => (
                <div key={backup.key} style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '12px',
                  background: '#f8f9fa',
                  borderRadius: '6px',
                  border: '1px solid #e1e5e9'
                }}>
                  <div>
                    <strong>{backup.filename}</strong>
                    <div style={{ fontSize: '0.8rem', color: '#666' }}>
                      {new Date(backup.timestamp).toLocaleString()} • 
                      {backup.ticketCount} tickets • 
                      {(backup.size / 1024).toFixed(1)} KB
                    </div>
                  </div>
                  <button 
                    className="btn btn-primary"
                    style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                    onClick={() => restoreBackup(backup.key)}
                  >
                    🔄 Restore
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Raw Data Viewer */}
      {showRawData && (
        <div>
          <h4>📄 Raw Data</h4>
          
          <div style={{ marginBottom: '16px' }}>
            <h5>Tickets Data:</h5>
            <pre style={{ 
              background: '#f8f9fa', 
              padding: '12px', 
              borderRadius: '6px', 
              overflow: 'auto', 
              maxHeight: '300px',
              fontSize: '0.8rem'
            }}>
              {JSON.stringify(tickets, null, 2)}
            </pre>
          </div>
          
          <div>
            <h5>Agent Statistics:</h5>
            <pre style={{ 
              background: '#f8f9fa', 
              padding: '12px', 
              borderRadius: '6px', 
              overflow: 'auto', 
              maxHeight: '200px',
              fontSize: '0.8rem'
            }}>
              {JSON.stringify(agentStats, null, 2)}
            </pre>
          </div>
        </div>
      )}

      {/* Browser Storage Access Instructions */}
      <div style={{ 
        background: '#e7f3ff', 
        border: '1px solid #b3d9ff', 
        padding: '16px', 
        borderRadius: '8px', 
        marginTop: '20px' 
      }}>
        <h5>🔧 Manual Access Instructions</h5>
        <p style={{ margin: '8px 0' }}>To view data directly in browser:</p>
        <ol style={{ margin: '8px 0', paddingLeft: '20px' }}>
          <li>Press <kbd>F12</kbd> to open Developer Tools</li>
          <li>Go to <strong>Application</strong> tab (Chrome) or <strong>Storage</strong> tab (Firefox)</li>
          <li>Expand <strong>Local Storage</strong> → <code>http://localhost:3000</code></li>
          <li>Look for keys: <code>supplychain_tickets</code> and <code>supplychain_agent_stats</code></li>
        </ol>
        
        <p style={{ margin: '8px 0' }}>Or use browser console:</p>
        <code style={{ 
          background: '#f8f9fa', 
          padding: '4px 8px', 
          borderRadius: '4px', 
          display: 'block',
          marginTop: '8px'
        }}>
          localStorage.getItem('supplychain_tickets')
        </code>
      </div>
    </div>
  );
};

export default DataViewer;