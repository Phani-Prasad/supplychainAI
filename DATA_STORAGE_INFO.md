# 🗄️ Data Storage Information

## Current Storage Location

The AI Agent ticket system stores data in **browser localStorage** with the following structure:

### Storage Keys
- `supplychain_tickets` - All ticket data (JSON array)
- `supplychain_agent_stats` - Agent performance statistics (JSON object)
- `file_backup_*` - Automatic backups (JSON objects)

### Physical Location
**Windows:** `%LOCALAPPDATA%\Google\Chrome\User Data\Default\Local Storage\leveldb\`
**macOS:** `~/Library/Application Support/Google/Chrome/Default/Local Storage/leveldb/`
**Linux:** `~/.config/google-chrome/Default/Local Storage/leveldb/`

## Data Structure

### Ticket Data Format
```json
{
  "id": "TKT-1698765432123",
  "title": "Inventory Shortage Alert",
  "description": "Critical inventory shortage detected...",
  "priority": "HIGH",
  "category": "INVENTORY",
  "status": "RESOLVED",
  "createdAt": "2024-01-15T10:30:00.000Z",
  "updatedAt": "2024-01-15T10:35:00.000Z",
  "assignedAgent": "agent-001",
  "resolution": {
    "solution": "Inventory levels optimized...",
    "actions": ["Action 1", "Action 2"],
    "impact": "Reduced stockout risk by 25%"
  },
  "timeline": [
    {
      "timestamp": "2024-01-15T10:30:00.000Z",
      "action": "CREATED",
      "description": "Ticket created by user",
      "actor": "USER"
    }
  ]
}
```

### Agent Statistics Format
```json
{
  "tasksCompleted": 15,
  "successRate": 0.95,
  "totalProcessingTime": 45000,
  "averageResolutionTime": 3000
}
```

## Storage Management

### Viewing Data
1. **In Application:** Go to AI Agents tab → Click "View Data Storage"
2. **Browser DevTools:** F12 → Application → Local Storage → localhost:3000
3. **Console:** `localStorage.getItem('supplychain_tickets')`

### Backup & Export
- **Auto Backup:** Creates timestamped backups automatically
- **Manual Export:** Download JSON file with all data
- **Import:** Upload previously exported JSON files

### Storage Limits
- **localStorage:** ~5-10MB per domain
- **Current Usage:** Displayed in Data Viewer
- **Cleanup:** Automatic backup rotation (keeps last 10)

## Alternative Storage Options

### Option 1: IndexedDB (Recommended Upgrade)
- **Capacity:** ~50MB+ per domain
- **Performance:** Better for large datasets
- **Structure:** Proper database with indexes

### Option 2: File-based Storage
- **Location:** Local file system or server
- **Persistence:** Survives browser data clearing
- **Sharing:** Can be shared between users/devices

### Option 3: Cloud Storage
- **Services:** Firebase, AWS, or custom API
- **Sync:** Real-time synchronization
- **Backup:** Automatic cloud backups

## Data Persistence

### What Persists
✅ All tickets and their complete timeline
✅ Agent performance statistics
✅ Automatic backups (last 10)
✅ User preferences and settings

### What Doesn't Persist
❌ Real-time processing state (resets on page refresh)
❌ Temporary UI state (modals, expanded views)
❌ Browser session data

### Data Loss Scenarios
- Browser data clearing (Ctrl+Shift+Del)
- Incognito/private browsing mode
- Different browsers/devices
- localStorage quota exceeded

## Security & Privacy

### Data Security
- **Local Only:** Data never leaves your browser
- **No Network:** No external API calls for storage
- **Encryption:** Browser-level encryption (HTTPS)

### Privacy
- **No Tracking:** No analytics or user tracking
- **No Sharing:** Data is not shared with external services
- **User Control:** Complete control over data export/import

## Troubleshooting

### Common Issues
1. **Data Missing:** Check if localStorage is enabled
2. **Storage Full:** Clear old backups or export data
3. **Import Fails:** Verify JSON format is correct
4. **Performance Slow:** Too much data, consider cleanup

### Recovery Options
1. **Restore Backup:** Use built-in backup system
2. **Import Previous Export:** Upload previously exported file
3. **Fresh Start:** Clear all data and start over

## Development Notes

### File Locations
- **Storage Utility:** `src/utils/ticketStorage.js`
- **File Storage:** `src/utils/fileStorage.js`
- **Data Viewer:** `src/components/DataViewer.js`
- **Main Component:** `src/components/AgenticAutomation.js`

### Key Functions
- `loadTickets()` - Load all tickets from storage
- `saveTickets()` - Save tickets to storage
- `addTicket()` - Create new ticket
- `updateTicket()` - Update existing ticket
- `exportTickets()` - Export data as JSON file