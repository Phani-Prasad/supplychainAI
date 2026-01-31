import React, { useState, useEffect } from 'react';
import TicketStorage from '../utils/ticketStorage';
import DataViewer from './DataViewer';
import GeminiConfig from './GeminiConfig';

const AgenticAutomation = ({ aiAgentManager }) => {
  const [tickets, setTickets] = useState([]);
  const [agent, setAgent] = useState(null);
  const [showCreateTicket, setShowCreateTicket] = useState(false);
  const [showDataViewer, setShowDataViewer] = useState(false);
  const [showGeminiConfig, setShowGeminiConfig] = useState(false);
  const [newTicket, setNewTicket] = useState({
    title: '',
    description: '',
    priority: 'MEDIUM',
    category: 'GENERAL'
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [ticketStorage] = useState(new TicketStorage());

  // Initialize the single AI agent
  useEffect(() => {
    const initializeAgent = () => {
      const agentStats = ticketStorage.loadAgentStats();
      const singleAgent = {
        id: 'agent-001',
        name: 'Supply Chain Assistant',
        type: 'UNIVERSAL',
        status: 'ACTIVE',
        description: 'Intelligent AI agent that handles all customer queries and supply chain issues',
        capabilities: [
          'Ticket Processing',
          'Issue Resolution',
          'Customer Communication',
          'Data Analysis',
          'Automated Responses',
          'Escalation Management'
        ],
        currentTask: null,
        tasksCompleted: agentStats.tasksCompleted,
        successRate: agentStats.successRate,
        averageResolutionTime: agentStats.averageResolutionTime,
        lastActivity: new Date().toISOString()
      };
      setAgent(singleAgent);
    };

    initializeAgent();
  }, [ticketStorage]);

  // Load tickets from storage on component mount
  useEffect(() => {
    const loadedTickets = ticketStorage.loadTickets();
    setTickets(loadedTickets);
  }, [ticketStorage]);

  // Auto-process tickets
  useEffect(() => {
    const processNextTicket = async () => {
      if (isProcessing) return;

      const openTicket = tickets.find(t => t.status === 'OPEN');
      if (openTicket && agent) {
        setIsProcessing(true);
        await processTicket(openTicket.id);
        setIsProcessing(false);
      }
    };

    const interval = setInterval(processNextTicket, 3000); // Check every 3 seconds
    return () => clearInterval(interval);
  }, [tickets, agent, isProcessing]);

  const createTicket = () => {
    if (!newTicket.title.trim() || !newTicket.description.trim()) {
      alert('Please fill in both title and description');
      return;
    }

    const ticketData = {
      title: newTicket.title,
      description: newTicket.description,
      priority: newTicket.priority,
      category: newTicket.category,
      assignedAgent: agent?.id,
      resolution: null
    };

    const createdTicket = ticketStorage.addTicket(ticketData);
    setTickets(prev => [createdTicket, ...prev]);
    setNewTicket({ title: '', description: '', priority: 'MEDIUM', category: 'GENERAL' });
    setShowCreateTicket(false);

    console.log('Ticket created:', createdTicket);
  };

  const processTicket = async (ticketId) => {
    console.log(`Agent ${agent.name} is processing ticket ${ticketId}`);
    const startTime = Date.now();

    // Step 1: Agent picks up the ticket
    const assignedTicket = ticketStorage.updateTicket(ticketId, { status: 'IN_PROGRESS' });
    ticketStorage.addTimelineEvent(ticketId, {
      action: 'ASSIGNED',
      description: `Ticket assigned to ${agent.name}`,
      actor: 'SYSTEM'
    });

    // Update local state
    setTickets(prev => prev.map(ticket => 
      ticket.id === ticketId ? ticketStorage.getTicket(ticketId) : ticket
    ));

    // Update agent status
    setAgent(prev => ({
      ...prev,
      currentTask: `Processing ticket ${ticketId}`,
      lastActivity: new Date().toISOString()
    }));

    // Wait 2 seconds (simulating processing time)
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Step 2: Agent analyzes the issue
    ticketStorage.addTimelineEvent(ticketId, {
      action: 'ANALYZING',
      description: 'Agent is analyzing the issue and gathering relevant data',
      actor: 'AGENT'
    });

    // Update local state
    setTickets(prev => prev.map(ticket => 
      ticket.id === ticketId ? ticketStorage.getTicket(ticketId) : ticket
    ));

    await new Promise(resolve => setTimeout(resolve, 3000));

    // Step 3: Agent provides resolution
    const currentTicket = ticketStorage.getTicket(ticketId);
    const resolution = generateResolution(currentTicket);

    // Update ticket with resolution
    ticketStorage.updateTicket(ticketId, { 
      status: 'RESOLVED',
      resolution: resolution
    });

    ticketStorage.addTimelineEvent(ticketId, {
      action: 'RESOLVED',
      description: 'Issue resolved by AI agent',
      actor: 'AGENT'
    });

    // Update local state
    setTickets(prev => prev.map(ticket => 
      ticket.id === ticketId ? ticketStorage.getTicket(ticketId) : ticket
    ));

    // Update agent stats
    const processingTime = Date.now() - startTime;
    const updatedStats = ticketStorage.updateAgentStats(processingTime);
    
    setAgent(prev => ({
      ...prev,
      currentTask: null,
      tasksCompleted: updatedStats.tasksCompleted,
      successRate: updatedStats.successRate,
      averageResolutionTime: updatedStats.averageResolutionTime,
      lastActivity: new Date().toISOString()
    }));

    console.log(`Ticket ${ticketId} resolved by agent in ${processingTime}ms`);
  };

  const generateResolution = (ticket) => {
    const resolutions = {
      INVENTORY: {
        solution: 'Inventory levels have been optimized and reorder points adjusted',
        actions: [
          'Analyzed current inventory levels',
          'Adjusted safety stock parameters',
          'Updated reorder points based on demand forecast',
          'Notified procurement team of urgent items'
        ],
        impact: 'Reduced stockout risk by 25% and optimized carrying costs'
      },
      DELIVERY: {
        solution: 'Delivery route optimized and carrier performance improved',
        actions: [
          'Reviewed delivery performance metrics',
          'Optimized routing algorithms',
          'Contacted carrier for service improvement',
          'Implemented real-time tracking updates'
        ],
        impact: 'Improved on-time delivery rate by 15%'
      },
      QUALITY: {
        solution: 'Quality control processes enhanced and supplier notified',
        actions: [
          'Investigated quality control checkpoints',
          'Identified root cause of quality issues',
          'Implemented additional quality checks',
          'Coordinated with supplier for corrective actions'
        ],
        impact: 'Reduced defect rate by 30%'
      },
      GENERAL: {
        solution: 'Issue analyzed and appropriate corrective measures implemented',
        actions: [
          'Conducted comprehensive analysis of the reported issue',
          'Identified potential root causes and contributing factors',
          'Implemented immediate corrective actions',
          'Established monitoring to prevent recurrence'
        ],
        impact: 'Issue resolved with preventive measures in place'
      }
    };

    return resolutions[ticket.category] || resolutions.GENERAL;
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'HIGH': return '#dc3545';
      case 'MEDIUM': return '#ffc107';
      case 'LOW': return '#28a745';
      default: return '#6c757d';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'OPEN': return '#dc3545';
      case 'IN_PROGRESS': return '#ffc107';
      case 'RESOLVED': return '#28a745';
      default: return '#6c757d';
    }
  };

  return (
    <div>
      {/* Agent Status Card */}
      <div className="card">
        <h2>🤖 AI Supply Chain Assistant</h2>
        
        {agent && (
          <div style={{ 
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            padding: '20px',
            borderRadius: '12px',
            marginBottom: '20px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ margin: '0 0 8px 0', color: 'white' }}>{agent.name}</h3>
                <p style={{ margin: '0 0 12px 0', opacity: 0.9 }}>{agent.description}</p>
                <div style={{ display: 'flex', gap: '20px', fontSize: '0.9rem', flexWrap: 'wrap' }}>
                  <span>📊 Tasks Completed: {agent.tasksCompleted}</span>
                  <span>✅ Success Rate: {(agent.successRate * 100).toFixed(1)}%</span>
                  <span>⏱️ Avg Resolution: {agent.averageResolutionTime ? `${(agent.averageResolutionTime / 1000).toFixed(1)}s` : 'N/A'}</span>
                  <span>🕒 Last Activity: {new Date(agent.lastActivity).toLocaleTimeString()}</span>
                </div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ 
                  width: '60px', 
                  height: '60px', 
                  background: agent.currentTask ? '#28a745' : '#6c757d',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '24px',
                  marginBottom: '8px',
                  animation: agent.currentTask ? 'pulse 2s infinite' : 'none'
                }}>
                  🤖
                </div>
                <div style={{ fontSize: '0.8rem', fontWeight: 'bold' }}>
                  {agent.currentTask ? 'PROCESSING' : 'IDLE'}
                </div>
              </div>
            </div>
            
            {agent.currentTask && (
              <div style={{ 
                marginTop: '16px',
                padding: '12px',
                background: 'rgba(255,255,255,0.1)',
                borderRadius: '8px'
              }}>
                <strong>Current Task:</strong> {agent.currentTask}
              </div>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}>
          <button 
            className="btn btn-primary"
            onClick={() => setShowCreateTicket(true)}
          >
            ➕ Create New Ticket
          </button>
          <button 
            className="btn btn-secondary"
            onClick={() => {
              if (window.confirm('Are you sure you want to clear all tickets? This action cannot be undone.')) {
                ticketStorage.clearAllTickets();
                setTickets([]);
              }
            }}
          >
            🗑️ Clear All Tickets
          </button>
          <button 
            className="btn btn-success"
            onClick={() => ticketStorage.exportTickets()}
          >
            💾 Export Tickets
          </button>
          <button 
            className="btn btn-secondary"
            onClick={() => {
              const loadedTickets = ticketStorage.loadTickets();
              setTickets(loadedTickets);
              const agentStats = ticketStorage.loadAgentStats();
              setAgent(prev => ({
                ...prev,
                tasksCompleted: agentStats.tasksCompleted,
                successRate: agentStats.successRate,
                averageResolutionTime: agentStats.averageResolutionTime
              }));
            }}
          >
            🔄 Refresh Data
          </button>
          <button 
            className="btn btn-secondary"
            onClick={() => setShowDataViewer(!showDataViewer)}
          >
            🗄️ {showDataViewer ? 'Hide' : 'View'} Data Storage
          </button>
          <button 
            className="btn btn-secondary"
            onClick={() => setShowGeminiConfig(!showGeminiConfig)}
          >
            🧠 {showGeminiConfig ? 'Hide' : 'Configure'} Gemini AI
          </button>
        </div>
      </div>

      {/* Create Ticket Modal */}
      {showCreateTicket && (
        <div className="card">
          <h3>Create New Support Ticket</h3>
          
          <div className="form-group">
            <label>Title</label>
            <input
              type="text"
              value={newTicket.title}
              onChange={(e) => setNewTicket(prev => ({ ...prev, title: e.target.value }))}
              placeholder="Brief description of the issue"
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              value={newTicket.description}
              onChange={(e) => setNewTicket(prev => ({ ...prev, description: e.target.value }))}
              placeholder="Detailed description of the issue"
              rows="4"
              style={{ width: '100%', padding: '10px', border: '2px solid #e1e5e9', borderRadius: '6px' }}
            />
          </div>

          <div style={{ display: 'flex', gap: '16px' }}>
            <div className="form-group" style={{ flex: 1 }}>
              <label>Priority</label>
              <select
                value={newTicket.priority}
                onChange={(e) => setNewTicket(prev => ({ ...prev, priority: e.target.value }))}
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </div>

            <div className="form-group" style={{ flex: 1 }}>
              <label>Category</label>
              <select
                value={newTicket.category}
                onChange={(e) => setNewTicket(prev => ({ ...prev, category: e.target.value }))}
              >
                <option value="GENERAL">General Issue</option>
                <option value="INVENTORY">Inventory Problem</option>
                <option value="DELIVERY">Delivery Issue</option>
                <option value="QUALITY">Quality Concern</option>
              </select>
            </div>
          </div>

          {/* Quick Templates */}
          <div style={{ marginTop: '16px', marginBottom: '16px' }}>
            <h5>Quick Templates:</h5>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button 
                className="btn btn-secondary"
                style={{ fontSize: '0.8rem', padding: '6px 12px' }}
                onClick={() => setNewTicket({
                  title: 'Inventory Shortage Alert',
                  description: 'Critical inventory shortage detected for SKU001 in NYC warehouse. Current stock: 5 units, minimum required: 50 units. Immediate restocking needed.',
                  priority: 'HIGH',
                  category: 'INVENTORY'
                })}
              >
                📦 Inventory Issue
              </button>
              <button 
                className="btn btn-secondary"
                style={{ fontSize: '0.8rem', padding: '6px 12px' }}
                onClick={() => setNewTicket({
                  title: 'Delayed Shipment Complaint',
                  description: 'Customer reports shipment #SH12345 is 3 days overdue. Expected delivery was Monday, customer is requesting immediate update and compensation.',
                  priority: 'MEDIUM',
                  category: 'DELIVERY'
                })}
              >
                🚚 Delivery Problem
              </button>
              <button 
                className="btn btn-secondary"
                style={{ fontSize: '0.8rem', padding: '6px 12px' }}
                onClick={() => setNewTicket({
                  title: 'Product Quality Defect',
                  description: 'Multiple customers reporting defective products from batch #B2024001. Quality control failure suspected. Need immediate investigation and recall assessment.',
                  priority: 'HIGH',
                  category: 'QUALITY'
                })}
              >
                ⚠️ Quality Issue
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px', marginTop: '20px' }}>
            <button className="btn btn-primary" onClick={createTicket}>
              Create Ticket
            </button>
            <button 
              className="btn btn-secondary" 
              onClick={() => setShowCreateTicket(false)}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Tickets List */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3>🎫 Support Tickets ({tickets.length})</h3>
          <div className="live-indicator">
            <div className="live-dot"></div>
            Live Updates
          </div>
        </div>

        {/* Ticket Statistics */}
        {tickets.length > 0 && (
          <div className="ticket-stats">
            <div className="stat-item">
              <span className="stat-number">{tickets.filter(t => t.status === 'OPEN').length}</span>
              <div className="stat-label">Open</div>
            </div>
            <div className="stat-item">
              <span className="stat-number">{tickets.filter(t => t.status === 'IN_PROGRESS').length}</span>
              <div className="stat-label">Processing</div>
            </div>
            <div className="stat-item">
              <span className="stat-number">{tickets.filter(t => t.status === 'RESOLVED').length}</span>
              <div className="stat-label">Resolved</div>
            </div>
            <div className="stat-item">
              <span className="stat-number">
                {tickets.length > 0 ? ((tickets.filter(t => t.status === 'RESOLVED').length / tickets.length) * 100).toFixed(0) : 0}%
              </span>
              <div className="stat-label">Resolution Rate</div>
            </div>
          </div>
        )}
        
        {tickets.length === 0 ? (
          <div style={{ 
            textAlign: 'center', 
            padding: '40px',
            background: '#f8f9fa',
            borderRadius: '8px',
            color: '#6c757d'
          }}>
            <h4>No tickets yet</h4>
            <p>Create your first support ticket to see the AI agent in action!</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {tickets.map(ticket => (
              <TicketCard 
                key={ticket.id} 
                ticket={ticket} 
                getPriorityColor={getPriorityColor}
                getStatusColor={getStatusColor}
              />
            ))}
          </div>
        )}
      </div>

      {/* Data Viewer */}
      {showDataViewer && <DataViewer />}

      {/* Gemini Configuration */}
      {showGeminiConfig && (
        <GeminiConfig 
          aiAgentManager={aiAgentManager}
          onConfigUpdate={(config) => {
            console.log('Gemini configuration updated:', config);
          }}
        />
      )}
    </div>
  );
};

// Separate component for ticket cards
const TicketCard = ({ ticket, getPriorityColor, getStatusColor }) => {
  const [expanded, setExpanded] = useState(false);

  const getTicketClass = (status) => {
    switch (status) {
      case 'OPEN': return 'ticket-open';
      case 'IN_PROGRESS': return 'ticket-processing';
      case 'RESOLVED': return 'ticket-resolved';
      default: return '';
    }
  };

  return (
    <div className={`ticket-card ${getTicketClass(ticket.status)}`} style={{
      border: '2px solid #e1e5e9',
      borderRadius: '12px',
      padding: '16px',
      background: 'white'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
            <h4 style={{ margin: 0, color: '#333' }}>{ticket.title}</h4>
            <span style={{
              padding: '4px 8px',
              borderRadius: '12px',
              fontSize: '0.8rem',
              fontWeight: 'bold',
              background: getPriorityColor(ticket.priority),
              color: 'white'
            }}>
              {ticket.priority}
            </span>
            <span style={{
              padding: '4px 8px',
              borderRadius: '12px',
              fontSize: '0.8rem',
              fontWeight: 'bold',
              background: getStatusColor(ticket.status),
              color: 'white'
            }}>
              {ticket.status}
            </span>
          </div>
          
          <p style={{ margin: '0 0 12px 0', color: '#666' }}>{ticket.description}</p>
          
          <div style={{ fontSize: '0.85rem', color: '#888' }}>
            <span>ID: {ticket.id}</span> • 
            <span> Created: {new Date(ticket.createdAt).toLocaleString()}</span> • 
            <span> Category: {ticket.category}</span>
          </div>
        </div>
        
        <button 
          className="btn btn-secondary"
          onClick={() => setExpanded(!expanded)}
          style={{ padding: '8px 12px', fontSize: '0.8rem' }}
        >
          {expanded ? '▲ Hide Details' : '▼ Show Details'}
        </button>
      </div>

      {expanded && (
        <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid #e1e5e9' }}>
          <h5>Timeline</h5>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {ticket.timeline.map((event, index) => (
              <div key={index} style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '8px',
                background: '#f8f9fa',
                borderRadius: '6px'
              }}>
                <span style={{ fontSize: '0.8rem', color: '#666', minWidth: '120px' }}>
                  {new Date(event.timestamp).toLocaleTimeString()}
                </span>
                <span style={{
                  padding: '2px 6px',
                  borderRadius: '4px',
                  fontSize: '0.7rem',
                  fontWeight: 'bold',
                  background: event.actor === 'AGENT' ? '#28a745' : event.actor === 'USER' ? '#007bff' : '#6c757d',
                  color: 'white',
                  minWidth: '60px',
                  textAlign: 'center'
                }}>
                  {event.actor}
                </span>
                <span style={{ flex: 1 }}>{event.description}</span>
              </div>
            ))}
          </div>

          {ticket.resolution && (
            <div style={{ marginTop: '16px' }}>
              <h5>Resolution</h5>
              <div style={{
                padding: '16px',
                background: '#d4edda',
                border: '1px solid #c3e6cb',
                borderRadius: '8px'
              }}>
                <h6 style={{ margin: '0 0 8px 0', color: '#155724' }}>Solution</h6>
                <p style={{ margin: '0 0 12px 0', color: '#155724' }}>{ticket.resolution.solution}</p>
                
                <h6 style={{ margin: '0 0 8px 0', color: '#155724' }}>Actions Taken</h6>
                <ul style={{ margin: '0 0 12px 0', paddingLeft: '20px', color: '#155724' }}>
                  {ticket.resolution.actions.map((action, index) => (
                    <li key={index}>{action}</li>
                  ))}
                </ul>
                
                <h6 style={{ margin: '0 0 4px 0', color: '#155724' }}>Impact</h6>
                <p style={{ margin: 0, color: '#155724', fontWeight: 'bold' }}>{ticket.resolution.impact}</p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AgenticAutomation;