// Simple ticket storage utility using localStorage
export class TicketStorage {
  constructor() {
    this.storageKey = 'supplychain_tickets';
    this.agentStorageKey = 'supplychain_agent_stats';
  }

  // Load all tickets from localStorage
  loadTickets() {
    try {
      const tickets = localStorage.getItem(this.storageKey);
      return tickets ? JSON.parse(tickets) : [];
    } catch (error) {
      console.error('Error loading tickets:', error);
      return [];
    }
  }

  // Save tickets to localStorage
  saveTickets(tickets) {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(tickets));
      return true;
    } catch (error) {
      console.error('Error saving tickets:', error);
      return false;
    }
  }

  // Add a new ticket
  addTicket(ticketData) {
    const tickets = this.loadTickets();
    const newTicket = {
      id: `TKT-${Date.now()}`,
      ...ticketData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'OPEN',
      timeline: [
        {
          timestamp: new Date().toISOString(),
          action: 'CREATED',
          description: 'Ticket created by user',
          actor: 'USER'
        }
      ]
    };
    
    tickets.unshift(newTicket);
    this.saveTickets(tickets);
    return newTicket;
  }

  // Update a ticket
  updateTicket(ticketId, updates) {
    const tickets = this.loadTickets();
    const ticketIndex = tickets.findIndex(t => t.id === ticketId);
    
    if (ticketIndex !== -1) {
      tickets[ticketIndex] = {
        ...tickets[ticketIndex],
        ...updates,
        updatedAt: new Date().toISOString()
      };
      this.saveTickets(tickets);
      return tickets[ticketIndex];
    }
    
    return null;
  }

  // Add timeline event to a ticket
  addTimelineEvent(ticketId, event) {
    const tickets = this.loadTickets();
    const ticketIndex = tickets.findIndex(t => t.id === ticketId);
    
    if (ticketIndex !== -1) {
      const timelineEvent = {
        timestamp: new Date().toISOString(),
        ...event
      };
      
      tickets[ticketIndex].timeline.push(timelineEvent);
      tickets[ticketIndex].updatedAt = new Date().toISOString();
      
      this.saveTickets(tickets);
      return tickets[ticketIndex];
    }
    
    return null;
  }

  // Get ticket by ID
  getTicket(ticketId) {
    const tickets = this.loadTickets();
    return tickets.find(t => t.id === ticketId);
  }

  // Get tickets by status
  getTicketsByStatus(status) {
    const tickets = this.loadTickets();
    return tickets.filter(t => t.status === status);
  }

  // Clear all tickets
  clearAllTickets() {
    try {
      localStorage.removeItem(this.storageKey);
      return true;
    } catch (error) {
      console.error('Error clearing tickets:', error);
      return false;
    }
  }

  // Load agent statistics
  loadAgentStats() {
    try {
      const stats = localStorage.getItem(this.agentStorageKey);
      return stats ? JSON.parse(stats) : {
        tasksCompleted: 0,
        successRate: 0.95,
        totalProcessingTime: 0,
        averageResolutionTime: 0
      };
    } catch (error) {
      console.error('Error loading agent stats:', error);
      return {
        tasksCompleted: 0,
        successRate: 0.95,
        totalProcessingTime: 0,
        averageResolutionTime: 0
      };
    }
  }

  // Save agent statistics
  saveAgentStats(stats) {
    try {
      localStorage.setItem(this.agentStorageKey, JSON.stringify(stats));
      return true;
    } catch (error) {
      console.error('Error saving agent stats:', error);
      return false;
    }
  }

  // Update agent statistics after completing a task
  updateAgentStats(processingTimeMs) {
    const stats = this.loadAgentStats();
    
    stats.tasksCompleted += 1;
    stats.totalProcessingTime += processingTimeMs;
    stats.averageResolutionTime = stats.totalProcessingTime / stats.tasksCompleted;
    
    // Simulate slight variations in success rate
    const variation = (Math.random() - 0.5) * 0.02; // ±1% variation
    stats.successRate = Math.max(0.85, Math.min(0.99, stats.successRate + variation));
    
    this.saveAgentStats(stats);
    return stats;
  }

  // Export tickets as JSON file
  exportTickets() {
    const tickets = this.loadTickets();
    const agentStats = this.loadAgentStats();
    
    const exportData = {
      exportDate: new Date().toISOString(),
      tickets: tickets,
      agentStatistics: agentStats,
      summary: {
        totalTickets: tickets.length,
        openTickets: tickets.filter(t => t.status === 'OPEN').length,
        inProgressTickets: tickets.filter(t => t.status === 'IN_PROGRESS').length,
        resolvedTickets: tickets.filter(t => t.status === 'RESOLVED').length
      }
    };
    
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `supply_chain_tickets_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    window.URL.revokeObjectURL(url);
  }
}

export default TicketStorage;