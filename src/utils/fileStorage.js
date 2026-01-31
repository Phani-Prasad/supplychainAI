// File-based storage utility for server-side persistence
// Note: This requires a simple backend server to handle file operations

export class FileStorage {
  constructor() {
    this.baseUrl = '/api/storage'; // Would need a backend API
    this.backupFolder = 'ticket_backups';
  }

  // Save data to server file
  async saveToFile(data, filename) {
    try {
      const response = await fetch(`${this.baseUrl}/save`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          filename: filename,
          data: data
        })
      });
      
      if (response.ok) {
        return await response.json();
      } else {
        throw new Error('Failed to save to server');
      }
    } catch (error) {
      console.error('Error saving to file:', error);
      // Fallback to localStorage
      this.saveToLocalStorage(data, filename);
      return { success: false, error: error.message, fallback: 'localStorage' };
    }
  }

  // Load data from server file
  async loadFromFile(filename) {
    try {
      const response = await fetch(`${this.baseUrl}/load/${filename}`);
      
      if (response.ok) {
        return await response.json();
      } else {
        throw new Error('Failed to load from server');
      }
    } catch (error) {
      console.error('Error loading from file:', error);
      // Fallback to localStorage
      return this.loadFromLocalStorage(filename);
    }
  }

  // Fallback: Save to localStorage with file-like structure
  saveToLocalStorage(data, filename) {
    try {
      const fileData = {
        filename: filename,
        timestamp: new Date().toISOString(),
        data: data
      };
      
      localStorage.setItem(`file_${filename}`, JSON.stringify(fileData));
      return { success: true, location: 'localStorage', filename: filename };
    } catch (error) {
      console.error('Error saving to localStorage:', error);
      return { success: false, error: error.message };
    }
  }

  // Fallback: Load from localStorage
  loadFromLocalStorage(filename) {
    try {
      const fileData = localStorage.getItem(`file_${filename}`);
      return fileData ? JSON.parse(fileData) : null;
    } catch (error) {
      console.error('Error loading from localStorage:', error);
      return null;
    }
  }

  // Auto-backup function
  async autoBackup(tickets, agentStats) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupData = {
      timestamp: new Date().toISOString(),
      tickets: tickets,
      agentStats: agentStats,
      version: '1.0'
    };

    const filename = `backup_${timestamp}.json`;
    
    // Try to save to server, fallback to localStorage
    const result = await this.saveToFile(backupData, filename);
    
    // Keep only last 10 backups in localStorage
    this.cleanupOldBackups();
    
    return result;
  }

  // Clean up old backups (keep only last 10)
  cleanupOldBackups() {
    try {
      const backupKeys = Object.keys(localStorage)
        .filter(key => key.startsWith('file_backup_'))
        .sort()
        .reverse();

      // Remove old backups (keep only 10 most recent)
      if (backupKeys.length > 10) {
        backupKeys.slice(10).forEach(key => {
          localStorage.removeItem(key);
        });
      }
    } catch (error) {
      console.error('Error cleaning up backups:', error);
    }
  }

  // List all available backups
  listBackups() {
    try {
      const backupKeys = Object.keys(localStorage)
        .filter(key => key.startsWith('file_backup_'))
        .map(key => {
          const data = JSON.parse(localStorage.getItem(key));
          return {
            key: key,
            filename: data.filename,
            timestamp: data.timestamp,
            ticketCount: data.data.tickets?.length || 0,
            size: JSON.stringify(data).length
          };
        })
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

      return backupKeys;
    } catch (error) {
      console.error('Error listing backups:', error);
      return [];
    }
  }

  // Restore from backup
  restoreFromBackup(backupKey) {
    try {
      const backupData = JSON.parse(localStorage.getItem(backupKey));
      
      if (backupData && backupData.data) {
        // Restore to main storage
        if (backupData.data.tickets) {
          localStorage.setItem('supplychain_tickets', JSON.stringify(backupData.data.tickets));
        }
        
        if (backupData.data.agentStats) {
          localStorage.setItem('supplychain_agent_stats', JSON.stringify(backupData.data.agentStats));
        }
        
        return { success: true, restored: backupData.data };
      }
      
      return { success: false, error: 'Invalid backup data' };
    } catch (error) {
      console.error('Error restoring backup:', error);
      return { success: false, error: error.message };
    }
  }

  // Export all data as downloadable file
  exportAllData(tickets, agentStats) {
    const exportData = {
      exportDate: new Date().toISOString(),
      application: 'Supply Chain AI Agent System',
      version: '1.0',
      data: {
        tickets: tickets,
        agentStats: agentStats
      },
      summary: {
        totalTickets: tickets.length,
        openTickets: tickets.filter(t => t.status === 'OPEN').length,
        resolvedTickets: tickets.filter(t => t.status === 'RESOLVED').length,
        agentTasksCompleted: agentStats.tasksCompleted || 0
      }
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `supplychain_export_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    window.URL.revokeObjectURL(url);

    return { success: true, filename: a.download };
  }
}

export default FileStorage;