export class AIAgentManager {
  constructor() {
    this.agents = new Map();
    this.ticketCounter = 1;
    this.communicationCounter = 1;
    this.decisionCounter = 1;
    this.llmEnabled = false; // Set to true when API key is provided
    this.apiKey = null;
    this.llmModel = 'gpt-3.5-turbo'; // Default model
  }

  // Configure Gemini LLM integration
  configureLLM(apiKey, model = 'gemini-2.0-flash-exp') {
    this.apiKey = apiKey;
    this.llmModel = model;
    this.llmEnabled = !!apiKey;
    console.log(`Gemini LLM configured: ${this.llmEnabled ? 'Enabled' : 'Disabled'} with model ${model}`);
  }

  // Auto-configure with embedded API key for demo
  autoConfigureLLM() {
    // For demo purposes - replace with your actual Gemini API key
    const demoApiKey = process.env.REACT_APP_GEMINI_API_KEY || 'DEMO_MODE';
    
    if (demoApiKey && demoApiKey !== 'DEMO_MODE') {
      this.configureLLM(demoApiKey, 'gemini-2.0-flash-exp');
      return true;
    } else {
      // Enable demo mode with enhanced templates
      this.llmEnabled = false;
      console.log('Running in demo mode - add REACT_APP_GEMINI_API_KEY to .env for full AI features');
      return false;
    }
  }

  // Make actual Gemini API call
  async callGemini(prompt, systemMessage = null) {
    if (!this.llmEnabled) {
      console.log('Gemini LLM not configured, using fallback logic');
      return null;
    }

    try {
      const fullPrompt = systemMessage ? `${systemMessage}\n\nUser Request: ${prompt}` : prompt;
      
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${this.llmModel}:generateContent?key=${this.apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: fullPrompt
            }]
          }],
          generationConfig: {
            temperature: 0.7,
            topK: 40,
            topP: 0.95,
            maxOutputTokens: 1024
          },
          safetySettings: [
            {
              category: "HARM_CATEGORY_HARASSMENT",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            },
            {
              category: "HARM_CATEGORY_HATE_SPEECH",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            },
            {
              category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            },
            {
              category: "HARM_CATEGORY_DANGEROUS_CONTENT",
              threshold: "BLOCK_MEDIUM_AND_ABOVE"
            }
          ]
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Gemini API error: ${response.status} - ${JSON.stringify(errorData)}`);
      }

      const data = await response.json();
      return data.candidates?.[0]?.content?.parts?.[0]?.text || null;
    } catch (error) {
      console.error('Gemini API call failed:', error);
      return null;
    }
  }

  // Initialize AI agents with supply chain data
  async initializeAgents(supplyChainData) {
    const agents = [
      {
        id: 'inventory-monitor',
        name: 'Inventory Monitor Agent',
        type: 'MONITORING',
        status: 'ACTIVE',
        description: 'Monitors inventory levels and creates tickets for low stock situations',
        capabilities: ['inventory_monitoring', 'ticket_creation', 'alert_generation'],
        lastAction: new Date().toISOString(),
        actionsPerformed: Math.floor(Math.random() * 50) + 10,
        successRate: 0.95 + Math.random() * 0.04
      },
      {
        id: 'supplier-communicator',
        name: 'Supplier Communication Agent',
        type: 'COMMUNICATION',
        status: 'ACTIVE',
        description: 'Handles automated communications with suppliers for orders and issues',
        capabilities: ['email_generation', 'supplier_communication', 'order_management'],
        lastAction: new Date().toISOString(),
        actionsPerformed: Math.floor(Math.random() * 30) + 5,
        successRate: 0.92 + Math.random() * 0.06
      },
      {
        id: 'route-optimizer',
        name: 'Route Optimization Agent',
        type: 'DECISION',
        status: 'ACTIVE',
        description: 'Makes intelligent rerouting decisions based on real-time conditions',
        capabilities: ['route_optimization', 'decision_making', 'cost_analysis'],
        lastAction: new Date().toISOString(),
        actionsPerformed: Math.floor(Math.random() * 40) + 8,
        successRate: 0.88 + Math.random() * 0.08
      },
      {
        id: 'demand-predictor',
        name: 'Demand Prediction Agent',
        type: 'ANALYTICS',
        status: 'ACTIVE',
        description: 'Continuously analyzes demand patterns and triggers proactive actions',
        capabilities: ['demand_analysis', 'pattern_recognition', 'predictive_alerts'],
        lastAction: new Date().toISOString(),
        actionsPerformed: Math.floor(Math.random() * 60) + 15,
        successRate: 0.91 + Math.random() * 0.07
      },
      {
        id: 'exception-handler',
        name: 'Exception Handling Agent',
        type: 'RESOLUTION',
        status: 'ACTIVE',
        description: 'Handles supply chain exceptions and automates resolution workflows',
        capabilities: ['exception_detection', 'workflow_automation', 'escalation_management'],
        lastAction: new Date().toISOString(),
        actionsPerformed: Math.floor(Math.random() * 25) + 3,
        successRate: 0.89 + Math.random() * 0.09
      },
      {
        id: 'cost-optimizer',
        name: 'Cost Optimization Agent',
        type: 'OPTIMIZATION',
        status: 'ACTIVE',
        description: 'Continuously optimizes costs across the supply chain network',
        capabilities: ['cost_analysis', 'optimization_algorithms', 'savings_identification'],
        lastAction: new Date().toISOString(),
        actionsPerformed: Math.floor(Math.random() * 35) + 7,
        successRate: 0.93 + Math.random() * 0.05
      }
    ];

    // Generate sample tickets based on supply chain data
    const tickets = await this.generateSampleTickets(supplyChainData, agents);
    
    // Generate sample communications
    const communications = await this.generateSampleCommunications(supplyChainData, agents);
    
    // Generate sample decisions
    const decisions = await this.generateSampleDecisions(supplyChainData, agents);

    // Calculate metrics
    const metrics = this.calculateAgentMetrics(agents, tickets, communications, decisions);

    return {
      agents,
      tickets,
      communications,
      decisions,
      metrics,
      recommendations: this.generateAgentRecommendations(metrics, supplyChainData)
    };
  }

  // Generate automated tickets based on supply chain conditions
  async generateSampleTickets(supplyChainData, agents) {
    const tickets = [];
    const ticketTypes = [
      'LOW_INVENTORY',
      'SUPPLIER_DELAY',
      'QUALITY_ISSUE',
      'DEMAND_SPIKE',
      'CAPACITY_CONSTRAINT',
      'COST_VARIANCE',
      'DELIVERY_EXCEPTION',
      'FORECAST_DEVIATION'
    ];

    const priorities = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
    const statuses = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'ESCALATED'];

    for (let i = 0; i < 15; i++) {
      const ticketType = ticketTypes[Math.floor(Math.random() * ticketTypes.length)];
      const priority = priorities[Math.floor(Math.random() * priorities.length)];
      const status = statuses[Math.floor(Math.random() * statuses.length)];
      const createdDate = new Date();
      createdDate.setHours(createdDate.getHours() - Math.floor(Math.random() * 72));

      // Generate title and description synchronously for sample data
      const ticketTitle = this.llmEnabled ? 
        await this.generateTicketTitle(ticketType, supplyChainData) : 
        this.getFallbackTicketTitle(ticketType);
      
      const ticketDescription = this.llmEnabled ? 
        await this.generateTicketDescription(ticketType, supplyChainData) : 
        this.getFallbackTicketDescription(ticketType);

      const ticket = {
        id: `TKT${String(this.ticketCounter++).padStart(4, '0')}`,
        type: ticketType,
        title: ticketTitle,
        description: ticketDescription,
        priority,
        status,
        createdBy: agents[Math.floor(Math.random() * agents.length)].id,
        assignedTo: status === 'OPEN' ? null : agents[Math.floor(Math.random() * agents.length)].id,
        createdDate: createdDate.toISOString(),
        updatedDate: new Date().toISOString(),
        resolvedDate: status === 'RESOLVED' ? new Date().toISOString() : null,
        category: this.getTicketCategory(ticketType),
        affectedSKUs: this.getAffectedSKUs(ticketType, supplyChainData),
        affectedLocations: this.getAffectedLocations(ticketType, supplyChainData),
        estimatedImpact: this.calculateTicketImpact(ticketType, priority),
        automatedActions: this.getAutomatedActions(ticketType),
        tags: this.generateTicketTags(ticketType, priority)
      };

      tickets.push(ticket);
    }

    return tickets.sort((a, b) => new Date(b.createdDate) - new Date(a.createdDate));
  }

  async generateTicketTitle(type, context = {}) {
    if (this.llmEnabled) {
      const prompt = `Generate a professional, concise ticket title for a supply chain issue of type: ${type}. 
      Context: ${JSON.stringify(context)}
      The title should be actionable and indicate urgency level. Maximum 80 characters.
      Return only the title, no quotes or additional text.`;
      
      const systemMessage = "You are an expert AI supply chain management assistant. Generate clear, professional ticket titles that help operations teams quickly understand and prioritize issues. Focus on actionable language and appropriate urgency indicators.";
      
      const geminiTitle = await this.callGemini(prompt, systemMessage);
      if (geminiTitle) {
        return geminiTitle.replace(/['"]/g, '').trim();
      }
    }

    // Fallback to predefined titles
    const titles = {
      'LOW_INVENTORY': 'Low Inventory Alert - Immediate Replenishment Required',
      'SUPPLIER_DELAY': 'Supplier Delivery Delay - Alternative Sourcing Needed',
      'QUALITY_ISSUE': 'Quality Control Issue - Batch Investigation Required',
      'DEMAND_SPIKE': 'Unexpected Demand Spike - Capacity Adjustment Needed',
      'CAPACITY_CONSTRAINT': 'Capacity Constraint - Production Bottleneck Detected',
      'COST_VARIANCE': 'Cost Variance Alert - Budget Deviation Detected',
      'DELIVERY_EXCEPTION': 'Delivery Exception - Customer Impact Assessment',
      'FORECAST_DEVIATION': 'Forecast Deviation - Model Recalibration Required'
    };
    return titles[type] || 'Supply Chain Issue Detected';
  }

  getFallbackTicketTitle(type) {
    const titles = {
      'LOW_INVENTORY': 'Low Inventory Alert - Immediate Replenishment Required',
      'SUPPLIER_DELAY': 'Supplier Delivery Delay - Alternative Sourcing Needed',
      'QUALITY_ISSUE': 'Quality Control Issue - Batch Investigation Required',
      'DEMAND_SPIKE': 'Unexpected Demand Spike - Capacity Adjustment Needed',
      'CAPACITY_CONSTRAINT': 'Capacity Constraint - Production Bottleneck Detected',
      'COST_VARIANCE': 'Cost Variance Alert - Budget Deviation Detected',
      'DELIVERY_EXCEPTION': 'Delivery Exception - Customer Impact Assessment',
      'FORECAST_DEVIATION': 'Forecast Deviation - Model Recalibration Required'
    };
    return titles[type] || 'Supply Chain Issue Detected';
  }

  async generateTicketDescription(type, data) {
    if (this.llmEnabled) {
      const contextData = {
        issueType: type,
        affectedSKUs: this.getAffectedSKUs(type, data),
        affectedLocations: this.getAffectedLocations(type, data),
        timestamp: new Date().toISOString(),
        dataPoints: data?.data?.length || 0
      };

      const prompt = `Generate a detailed, professional description for a supply chain ticket of type: ${type}.
      
      Context Data:
      - Issue Type: ${type}
      - Affected SKUs: ${contextData.affectedSKUs.join(', ')}
      - Affected Locations: ${contextData.affectedLocations.join(', ')}
      - Data Points Available: ${contextData.dataPoints}
      
      The description should:
      1. Clearly explain the issue and its impact
      2. Include specific details about affected resources
      3. Suggest immediate actions needed
      4. Be professional and actionable
      5. Be 2-3 sentences, maximum 200 words
      
      Return only the description text.`;
      
      const systemMessage = "You are an expert supply chain operations manager. Write clear, actionable ticket descriptions that help teams understand issues quickly and take appropriate action. Focus on impact, urgency, and next steps.";
      
      const geminiDescription = await this.callGemini(prompt, systemMessage);
      if (geminiDescription) {
        return geminiDescription.trim();
      }
    }

    // Fallback descriptions
    const descriptions = {
      'LOW_INVENTORY': `Inventory levels have fallen below safety stock thresholds. Current stock levels are critically low and require immediate replenishment to avoid stockouts.`,
      'SUPPLIER_DELAY': `Supplier has reported delivery delays due to logistics constraints. Expected delivery date has been pushed back by 3-5 days, potentially impacting customer orders.`,
      'QUALITY_ISSUE': `Quality control has identified issues with incoming batch. Products do not meet quality standards and require investigation and potential supplier communication.`,
      'DEMAND_SPIKE': `Unexpected increase in demand detected. Current demand is 40% higher than forecasted, requiring immediate capacity and inventory adjustments.`,
      'CAPACITY_CONSTRAINT': `Production capacity constraints identified. Current throughput is insufficient to meet demand requirements, causing potential delays.`,
      'COST_VARIANCE': `Significant cost variance detected in procurement. Actual costs are 15% higher than budgeted, requiring cost optimization review.`,
      'DELIVERY_EXCEPTION': `Delivery exception reported by carrier. Shipment is delayed due to weather conditions, potentially impacting customer satisfaction.`,
      'FORECAST_DEVIATION': `Actual demand significantly deviates from forecast. Model accuracy has decreased and requires recalibration with recent data.`
    };
    return descriptions[type] || 'Supply chain issue requires attention and resolution.';
  }

  getFallbackTicketDescription(type) {
    const descriptions = {
      'LOW_INVENTORY': `Inventory levels have fallen below safety stock thresholds. Current stock levels are critically low and require immediate replenishment to avoid stockouts.`,
      'SUPPLIER_DELAY': `Supplier has reported delivery delays due to logistics constraints. Expected delivery date has been pushed back by 3-5 days, potentially impacting customer orders.`,
      'QUALITY_ISSUE': `Quality control has identified issues with incoming batch. Products do not meet quality standards and require investigation and potential supplier communication.`,
      'DEMAND_SPIKE': `Unexpected increase in demand detected. Current demand is 40% higher than forecasted, requiring immediate capacity and inventory adjustments.`,
      'CAPACITY_CONSTRAINT': `Production capacity constraints identified. Current throughput is insufficient to meet demand requirements, causing potential delays.`,
      'COST_VARIANCE': `Significant cost variance detected in procurement. Actual costs are 15% higher than budgeted, requiring cost optimization review.`,
      'DELIVERY_EXCEPTION': `Delivery exception reported by carrier. Shipment is delayed due to weather conditions, potentially impacting customer satisfaction.`,
      'FORECAST_DEVIATION': `Actual demand significantly deviates from forecast. Model accuracy has decreased and requires recalibration with recent data.`
    };
    return descriptions[type] || 'Supply chain issue requires attention and resolution.';
  }

  getTicketCategory(type) {
    const categories = {
      'LOW_INVENTORY': 'Inventory Management',
      'SUPPLIER_DELAY': 'Supplier Relations',
      'QUALITY_ISSUE': 'Quality Control',
      'DEMAND_SPIKE': 'Demand Planning',
      'CAPACITY_CONSTRAINT': 'Operations',
      'COST_VARIANCE': 'Financial',
      'DELIVERY_EXCEPTION': 'Logistics',
      'FORECAST_DEVIATION': 'Analytics'
    };
    return categories[type] || 'General';
  }

  getAffectedSKUs(type, data) {
    const defaultSKUs = ['SKU001', 'SKU002', 'SKU003'];
    if (!data || !data.data || data.data.length === 0) return defaultSKUs.slice(0, 2);
    const skus = [...new Set(data.data.map(d => d.sku))];
    if (skus.length === 0) return defaultSKUs.slice(0, 2);
    const numAffected = Math.min(Math.floor(Math.random() * 3) + 1, skus.length);
    return skus.slice(0, numAffected);
  }

  getAffectedLocations(type, data) {
    const defaultLocations = ['NYC', 'LA', 'CHI'];
    if (!data || !data.echelon || data.echelon.length === 0) return defaultLocations.slice(0, 2);
    const locations = data.echelon.map(e => e.location);
    if (locations.length === 0) return defaultLocations.slice(0, 2);
    const numAffected = Math.min(Math.floor(Math.random() * 2) + 1, locations.length);
    return locations.slice(0, numAffected);
  }

  calculateTicketImpact(type, priority) {
    const baseImpact = {
      'LOW_INVENTORY': 8500,
      'SUPPLIER_DELAY': 12000,
      'QUALITY_ISSUE': 15000,
      'DEMAND_SPIKE': 6000,
      'CAPACITY_CONSTRAINT': 18000,
      'COST_VARIANCE': 9500,
      'DELIVERY_EXCEPTION': 4500,
      'FORECAST_DEVIATION': 7200
    };

    const priorityMultiplier = {
      'LOW': 0.5,
      'MEDIUM': 1.0,
      'HIGH': 1.5,
      'CRITICAL': 2.0
    };

    return Math.round((baseImpact[type] || 5000) * (priorityMultiplier[priority] || 1.0));
  }

  getAutomatedActions(type) {
    const actions = {
      'LOW_INVENTORY': ['Generate purchase order', 'Alert procurement team', 'Check alternative suppliers'],
      'SUPPLIER_DELAY': ['Contact supplier', 'Identify backup suppliers', 'Adjust delivery schedules'],
      'QUALITY_ISSUE': ['Quarantine batch', 'Notify quality team', 'Initiate supplier communication'],
      'DEMAND_SPIKE': ['Increase production', 'Expedite shipments', 'Alert capacity planning'],
      'CAPACITY_CONSTRAINT': ['Optimize production schedule', 'Consider outsourcing', 'Alert operations'],
      'COST_VARIANCE': ['Analyze cost drivers', 'Review supplier contracts', 'Generate cost report'],
      'DELIVERY_EXCEPTION': ['Contact carrier', 'Notify customers', 'Arrange alternative delivery'],
      'FORECAST_DEVIATION': ['Retrain model', 'Update parameters', 'Generate accuracy report']
    };
    return actions[type] || ['Investigate issue', 'Generate report'];
  }

  generateTicketTags(type, priority) {
    const baseTags = ['automated', 'ai-generated'];
    const typeTags = {
      'LOW_INVENTORY': ['inventory', 'replenishment', 'stockout-risk'],
      'SUPPLIER_DELAY': ['supplier', 'logistics', 'delay'],
      'QUALITY_ISSUE': ['quality', 'batch', 'investigation'],
      'DEMAND_SPIKE': ['demand', 'capacity', 'planning'],
      'CAPACITY_CONSTRAINT': ['production', 'bottleneck', 'operations'],
      'COST_VARIANCE': ['cost', 'budget', 'variance'],
      'DELIVERY_EXCEPTION': ['delivery', 'carrier', 'customer-impact'],
      'FORECAST_DEVIATION': ['forecast', 'accuracy', 'model']
    };
    
    const priorityTag = priority.toLowerCase();
    return [...baseTags, ...typeTags[type] || [], priorityTag];
  }

  // Generate automated supplier communications
  async generateSampleCommunications(supplyChainData, agents) {
    const communications = [];
    const communicationTypes = [
      'ORDER_CONFIRMATION',
      'DELIVERY_INQUIRY',
      'QUALITY_CONCERN',
      'PRICE_NEGOTIATION',
      'CAPACITY_REQUEST',
      'PERFORMANCE_REVIEW',
      'CONTRACT_RENEWAL',
      'EMERGENCY_ORDER'
    ];

    const suppliers = [
      'Acme Manufacturing Co.',
      'Global Supply Partners',
      'Premium Components Ltd.',
      'Reliable Materials Inc.',
      'Strategic Sourcing Group'
    ];

    for (let i = 0; i < 12; i++) {
      const type = communicationTypes[Math.floor(Math.random() * communicationTypes.length)];
      const supplier = suppliers[Math.floor(Math.random() * suppliers.length)];
      const sentDate = new Date();
      sentDate.setHours(sentDate.getHours() - Math.floor(Math.random() * 48));

      const communication = {
        id: `COMM${String(this.communicationCounter++).padStart(4, '0')}`,
        type,
        supplier,
        subject: this.llmEnabled ? 
          await this.generateCommunicationSubject(type, supplier) : 
          this.getFallbackCommunicationSubject(type, supplier),
        content: this.llmEnabled ? 
          await this.generateCommunicationContent(type, supplier, supplyChainData) : 
          this.getFallbackCommunicationContent(type, supplier, supplyChainData),
        sentDate: sentDate.toISOString(),
        status: Math.random() > 0.3 ? 'SENT' : 'PENDING',
        priority: this.getCommunicationPriority(type),
        generatedBy: agents.find(a => a.type === 'COMMUNICATION')?.id || 'supplier-communicator',
        responseExpected: Math.random() > 0.4,
        responseReceived: Math.random() > 0.6,
        category: this.getCommunicationCategory(type),
        attachments: this.getCommunicationAttachments(type),
        followUpRequired: Math.random() > 0.7,
        estimatedResponseTime: Math.floor(Math.random() * 24) + 4 // 4-28 hours
      };

      communications.push(communication);
    }

    return communications.sort((a, b) => new Date(b.sentDate) - new Date(a.sentDate));
  }

  async generateCommunicationSubject(type, supplier) {
    if (this.llmEnabled) {
      const prompt = `Generate a professional email subject line for supply chain communication.
      
      Details:
      - Communication Type: ${type}
      - Supplier: ${supplier}
      - Reference: PO#${Math.floor(Math.random() * 10000) + 1000}
      
      Requirements:
      1. Professional and clear
      2. Indicates urgency appropriately
      3. Includes relevant reference numbers
      4. Maximum 60 characters
      5. Action-oriented when needed
      
      Return only the subject line, no quotes.`;
      
      const systemMessage = "You are an expert supply chain communication specialist. Create clear, professional email subject lines that help recipients quickly understand the purpose and urgency of communications.";
      
      const geminiSubject = await this.callGemini(prompt, systemMessage);
      if (geminiSubject) {
        return geminiSubject.replace(/['"]/g, '').trim();
      }
    }

    // Fallback subjects
    const subjects = {
      'ORDER_CONFIRMATION': `Order Confirmation Required - PO #${Math.floor(Math.random() * 10000) + 1000}`,
      'DELIVERY_INQUIRY': `Delivery Status Inquiry - Shipment Tracking Update`,
      'QUALITY_CONCERN': `Quality Issue Discussion - Batch QC Results`,
      'PRICE_NEGOTIATION': `Price Review Discussion - Contract Terms Update`,
      'CAPACITY_REQUEST': `Capacity Increase Request - Production Planning`,
      'PERFORMANCE_REVIEW': `Supplier Performance Review - Q4 Assessment`,
      'CONTRACT_RENEWAL': `Contract Renewal Discussion - Terms and Conditions`,
      'EMERGENCY_ORDER': `Urgent Order Request - Immediate Fulfillment Needed`
    };
    return subjects[type] || `Communication with ${supplier}`;
  }

  getFallbackCommunicationSubject(type, supplier) {
    const subjects = {
      'ORDER_CONFIRMATION': `Order Confirmation Required - PO #${Math.floor(Math.random() * 10000) + 1000}`,
      'DELIVERY_INQUIRY': `Delivery Status Inquiry - Shipment Tracking Update`,
      'QUALITY_CONCERN': `Quality Issue Discussion - Batch QC Results`,
      'PRICE_NEGOTIATION': `Price Review Discussion - Contract Terms Update`,
      'CAPACITY_REQUEST': `Capacity Increase Request - Production Planning`,
      'PERFORMANCE_REVIEW': `Supplier Performance Review - Q4 Assessment`,
      'CONTRACT_RENEWAL': `Contract Renewal Discussion - Terms and Conditions`,
      'EMERGENCY_ORDER': `Urgent Order Request - Immediate Fulfillment Needed`
    };
    return subjects[type] || `Communication with ${supplier}`;
  }

  async generateCommunicationContent(type, supplier, data) {
    if (this.llmEnabled) {
      const contextData = {
        communicationType: type,
        supplierName: supplier,
        currentDate: new Date().toLocaleDateString(),
        orderReference: `PO${Math.floor(Math.random() * 10000) + 1000}`,
        shipmentReference: `SHP${Math.floor(Math.random() * 10000)}`,
        batchId: `BCH${Math.floor(Math.random() * 10000)}`,
        projectedIncrease: Math.floor(Math.random() * 50) + 20,
        timeline: Math.floor(Math.random() * 6) + 3
      };

      const prompt = `Generate a professional email communication for supply chain management.
      
      Communication Details:
      - Type: ${type}
      - Supplier: ${supplier}
      - Date: ${contextData.currentDate}
      - Reference: ${contextData.orderReference}
      
      Requirements:
      1. Professional business tone
      2. Clear subject matter and purpose
      3. Specific action items or requests
      4. Appropriate urgency level
      5. Professional closing
      6. Include relevant details (quantities, dates, references)
      
      Communication Type Guidelines:
      - ORDER_CONFIRMATION: Request confirmation of new purchase order
      - DELIVERY_INQUIRY: Follow up on shipment status and delays
      - QUALITY_CONCERN: Address quality issues with recent deliveries
      - PRICE_NEGOTIATION: Discuss pricing optimization opportunities
      - CAPACITY_REQUEST: Request capacity expansion discussion
      - GENERAL_INQUIRY: General supply chain coordination
      
      Generate a complete email body (no subject line needed).`;
      
      const systemMessage = "You are an expert supply chain procurement manager. Write professional, clear, and actionable email communications with suppliers. Maintain a collaborative tone while being specific about requirements and timelines.";
      
      const geminiContent = await this.callGemini(prompt, systemMessage);
      if (geminiContent) {
        return geminiContent.trim();
      }
    }

    // Fallback content
    const contents = {
      'ORDER_CONFIRMATION': `Dear ${supplier} Team,\n\nWe have submitted a new purchase order and require confirmation of receipt and expected delivery timeline. Please confirm availability and provide updated delivery schedule.\n\nOrder Details:\n- Quantity: ${Math.floor(Math.random() * 1000) + 100} units\n- Expected Delivery: ${new Date(Date.now() + Math.random() * 14 * 24 * 60 * 60 * 1000).toDateString()}\n\nPlease respond within 24 hours.\n\nBest regards,\nAI Procurement Agent`,
      
      'DELIVERY_INQUIRY': `Dear ${supplier} Team,\n\nWe are following up on the status of our recent shipment. Our systems indicate a potential delay that may impact our production schedule.\n\nShipment Reference: SHP${Math.floor(Math.random() * 10000)}\nOriginal Delivery Date: ${new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toDateString()}\n\nPlease provide updated tracking information and revised delivery estimate.\n\nRegards,\nAI Logistics Agent`,
      
      'QUALITY_CONCERN': `Dear ${supplier} Quality Team,\n\nOur quality control has identified some concerns with the recent batch delivery. We need to discuss corrective actions and prevention measures.\n\nBatch ID: BCH${Math.floor(Math.random() * 10000)}\nIssues Identified: Specification variance detected\nImpact Level: Medium\n\nPlease schedule a quality review meeting within 48 hours.\n\nBest regards,\nAI Quality Agent`,
      
      'PRICE_NEGOTIATION': `Dear ${supplier} Commercial Team,\n\nBased on our market analysis and volume projections, we would like to discuss pricing optimization opportunities for our ongoing partnership.\n\nProposed Discussion Points:\n- Volume-based pricing tiers\n- Long-term contract benefits\n- Market rate alignment\n\nPlease confirm your availability for a commercial discussion.\n\nRegards,\nAI Procurement Agent`,
      
      'CAPACITY_REQUEST': `Dear ${supplier} Operations Team,\n\nDue to increased demand forecasts, we need to discuss capacity expansion possibilities to support our growth requirements.\n\nProjected Increase: ${Math.floor(Math.random() * 50) + 20}%\nTimeline: Next ${Math.floor(Math.random() * 6) + 3} months\nCritical SKUs: High-priority items\n\nPlease advise on your capacity flexibility and lead times.\n\nBest regards,\nAI Planning Agent`
    };
    
    return contents[type] || `Automated communication regarding supply chain coordination with ${supplier}.`;
  }

  getFallbackCommunicationContent(type, supplier, data) {
    const contents = {
      'ORDER_CONFIRMATION': `Dear ${supplier} Team,\n\nWe have submitted a new purchase order and require confirmation of receipt and expected delivery timeline. Please confirm availability and provide updated delivery schedule.\n\nOrder Details:\n- Quantity: ${Math.floor(Math.random() * 1000) + 100} units\n- Expected Delivery: ${new Date(Date.now() + Math.random() * 14 * 24 * 60 * 60 * 1000).toDateString()}\n\nPlease respond within 24 hours.\n\nBest regards,\nAI Procurement Agent`,
      'DELIVERY_INQUIRY': `Dear ${supplier} Team,\n\nWe are following up on the status of our recent shipment. Our systems indicate a potential delay that may impact our production schedule.\n\nShipment Reference: SHP${Math.floor(Math.random() * 10000)}\nOriginal Delivery Date: ${new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toDateString()}\n\nPlease provide updated tracking information and revised delivery estimate.\n\nRegards,\nAI Logistics Agent`
    };
    return contents[type] || `Automated communication regarding supply chain coordination with ${supplier}.`;
  }

  getCommunicationPriority(type) {
    const priorities = {
      'ORDER_CONFIRMATION': 'MEDIUM',
      'DELIVERY_INQUIRY': 'HIGH',
      'QUALITY_CONCERN': 'HIGH',
      'PRICE_NEGOTIATION': 'LOW',
      'CAPACITY_REQUEST': 'MEDIUM',
      'PERFORMANCE_REVIEW': 'LOW',
      'CONTRACT_RENEWAL': 'MEDIUM',
      'EMERGENCY_ORDER': 'CRITICAL'
    };
    return priorities[type] || 'MEDIUM';
  }

  getCommunicationCategory(type) {
    const categories = {
      'ORDER_CONFIRMATION': 'Procurement',
      'DELIVERY_INQUIRY': 'Logistics',
      'QUALITY_CONCERN': 'Quality',
      'PRICE_NEGOTIATION': 'Commercial',
      'CAPACITY_REQUEST': 'Planning',
      'PERFORMANCE_REVIEW': 'Supplier Management',
      'CONTRACT_RENEWAL': 'Legal',
      'EMERGENCY_ORDER': 'Operations'
    };
    return categories[type] || 'General';
  }

  getCommunicationAttachments(type) {
    const attachments = {
      'ORDER_CONFIRMATION': ['purchase_order.pdf', 'specifications.xlsx'],
      'DELIVERY_INQUIRY': ['tracking_report.pdf'],
      'QUALITY_CONCERN': ['qc_report.pdf', 'batch_analysis.xlsx'],
      'PRICE_NEGOTIATION': ['market_analysis.pdf', 'volume_forecast.xlsx'],
      'CAPACITY_REQUEST': ['demand_forecast.pdf', 'capacity_requirements.xlsx'],
      'PERFORMANCE_REVIEW': ['performance_scorecard.pdf', 'kpi_dashboard.xlsx'],
      'CONTRACT_RENEWAL': ['contract_terms.pdf'],
      'EMERGENCY_ORDER': ['urgent_requirements.pdf']
    };
    return attachments[type] || [];
  }

  // Generate automated routing decisions
  async generateSampleDecisions(supplyChainData, agents) {
    const decisions = [];
    const decisionTypes = [
      'ROUTE_OPTIMIZATION',
      'SUPPLIER_SELECTION',
      'INVENTORY_REBALANCING',
      'CAPACITY_ALLOCATION',
      'EMERGENCY_REROUTING',
      'COST_OPTIMIZATION',
      'DEMAND_ALLOCATION',
      'QUALITY_ESCALATION'
    ];

    for (let i = 0; i < 10; i++) {
      const type = decisionTypes[Math.floor(Math.random() * decisionTypes.length)];
      const madeDate = new Date();
      madeDate.setMinutes(madeDate.getMinutes() - Math.floor(Math.random() * 1440)); // Last 24 hours

      const decision = {
        id: `DEC${String(this.decisionCounter++).padStart(4, '0')}`,
        type,
        title: this.llmEnabled ? 
          await this.generateDecisionTitle(type) : 
          this.getFallbackDecisionTitle(type),
        description: this.llmEnabled ? 
          await this.generateDecisionDescription(type, supplyChainData) : 
          this.getFallbackDecisionDescription(type, supplyChainData),
        madeBy: this.getDecisionAgent(type, agents),
        madeDate: madeDate.toISOString(),
        status: Math.random() > 0.2 ? 'IMPLEMENTED' : 'PENDING',
        confidence: Math.round((0.75 + Math.random() * 0.24) * 100), // 75-99%
        expectedImpact: this.calculateDecisionImpact(type),
        actualImpact: Math.random() > 0.3 ? this.calculateActualImpact(type) : null,
        criteria: this.getDecisionCriteria(type),
        alternatives: this.getDecisionAlternatives(type),
        riskLevel: this.getDecisionRiskLevel(type),
        approvalRequired: Math.random() > 0.6,
        approvedBy: Math.random() > 0.5 ? 'system' : 'human_supervisor',
        executionTime: Math.floor(Math.random() * 300) + 30, // 30-330 seconds
        category: this.getDecisionCategory(type)
      };

      decisions.push(decision);
    }

    return decisions.sort((a, b) => new Date(b.madeDate) - new Date(a.madeDate));
  }

  async generateDecisionTitle(type) {
    if (this.llmEnabled) {
      const prompt = `Generate a clear, professional title for an AI supply chain decision.
      
      Decision Type: ${type}
      
      Requirements:
      1. Clear and descriptive
      2. Indicates the decision scope
      3. Professional business language
      4. Maximum 60 characters
      5. Action-oriented
      
      Examples of good titles:
      - "Route Optimization for Cost Reduction"
      - "Emergency Supplier Selection - SKU123"
      - "Inventory Rebalancing - NYC to LA"
      
      Return only the title, no quotes.`;
      
      const systemMessage = "You are an expert supply chain decision analyst. Create clear, professional titles for AI-made decisions that help operations teams quickly understand the scope and impact of automated choices.";
      
      const geminiTitle = await this.callGemini(prompt, systemMessage);
      if (geminiTitle) {
        return geminiTitle.replace(/['"]/g, '').trim();
      }
    }

    // Fallback titles
    const titles = {
      'ROUTE_OPTIMIZATION': 'Optimal Route Selection for Shipment Delivery',
      'SUPPLIER_SELECTION': 'Alternative Supplier Selection for Critical SKU',
      'INVENTORY_REBALANCING': 'Cross-Location Inventory Rebalancing Decision',
      'CAPACITY_ALLOCATION': 'Production Capacity Allocation Optimization',
      'EMERGENCY_REROUTING': 'Emergency Rerouting Due to Disruption',
      'COST_OPTIMIZATION': 'Cost Reduction Strategy Implementation',
      'DEMAND_ALLOCATION': 'Demand Allocation Across Distribution Network',
      'QUALITY_ESCALATION': 'Quality Issue Escalation and Resolution Path'
    };
    return titles[type] || 'Automated Supply Chain Decision';
  }

  getFallbackDecisionTitle(type) {
    const titles = {
      'ROUTE_OPTIMIZATION': 'Optimal Route Selection for Shipment Delivery',
      'SUPPLIER_SELECTION': 'Alternative Supplier Selection for Critical SKU',
      'INVENTORY_REBALANCING': 'Cross-Location Inventory Rebalancing Decision',
      'CAPACITY_ALLOCATION': 'Production Capacity Allocation Optimization',
      'EMERGENCY_REROUTING': 'Emergency Rerouting Due to Disruption',
      'COST_OPTIMIZATION': 'Cost Reduction Strategy Implementation',
      'DEMAND_ALLOCATION': 'Demand Allocation Across Distribution Network',
      'QUALITY_ESCALATION': 'Quality Issue Escalation and Resolution Path'
    };
    return titles[type] || 'Automated Supply Chain Decision';
  }

  getFallbackDecisionDescription(type, data) {
    const descriptions = {
      'ROUTE_OPTIMIZATION': 'AI agent analyzed multiple routing options and selected the most cost-effective path while maintaining delivery commitments. Decision based on real-time traffic, fuel costs, and delivery windows.',
      'SUPPLIER_SELECTION': 'Primary supplier capacity constraints detected. AI agent evaluated alternative suppliers based on quality scores, delivery performance, and cost metrics to ensure continuity.'
    };
    return descriptions[type] || 'Automated decision made by AI agent based on predefined criteria and real-time data analysis.';
  }

  async generateDecisionDescription(type, data) {
    if (this.llmEnabled) {
      const contextData = {
        decisionType: type,
        timestamp: new Date().toISOString(),
        affectedSKUs: this.getAffectedSKUs(type, data),
        affectedLocations: this.getAffectedLocations(type, data),
        dataPoints: data?.data?.length || 0
      };

      const prompt = `Generate a detailed description for an AI-made supply chain decision.
      
      Decision Context:
      - Decision Type: ${type}
      - Affected SKUs: ${contextData.affectedSKUs.join(', ')}
      - Affected Locations: ${contextData.affectedLocations.join(', ')}
      - Available Data Points: ${contextData.dataPoints}
      - Decision Timestamp: ${contextData.timestamp}
      
      The description should explain:
      1. What triggered the decision
      2. What analysis was performed
      3. What decision was made and why
      4. Expected impact and benefits
      5. Risk mitigation measures
      
      Decision Type Guidelines:
      - ROUTE_OPTIMIZATION: Selecting optimal shipping routes
      - SUPPLIER_SELECTION: Choosing alternative suppliers
      - INVENTORY_REBALANCING: Moving inventory between locations
      - CAPACITY_ALLOCATION: Optimizing production capacity
      - EMERGENCY_REROUTING: Handling supply chain disruptions
      - COST_OPTIMIZATION: Reducing operational costs
      - DEMAND_ALLOCATION: Distributing demand across network
      - QUALITY_ESCALATION: Managing quality issues
      
      Write 2-3 sentences explaining the AI decision rationale.`;
      
      const systemMessage = "You are an expert AI supply chain decision engine. Explain your decision-making process clearly, focusing on data analysis, optimization criteria, and expected outcomes. Be specific about the reasoning and benefits.";
      
      const geminiDescription = await this.callGemini(prompt, systemMessage);
      if (geminiDescription) {
        return geminiDescription.trim();
      }
    }

    // Fallback descriptions
    const descriptions = {
      'ROUTE_OPTIMIZATION': 'AI agent analyzed multiple routing options and selected the most cost-effective path while maintaining delivery commitments. Decision based on real-time traffic, fuel costs, and delivery windows.',
      'SUPPLIER_SELECTION': 'Primary supplier capacity constraints detected. AI agent evaluated alternative suppliers based on quality scores, delivery performance, and cost metrics to ensure continuity.',
      'INVENTORY_REBALANCING': 'Inventory imbalance detected across network locations. AI agent initiated transfer orders to optimize stock levels and reduce stockout risk while minimizing transfer costs.',
      'CAPACITY_ALLOCATION': 'Production capacity constraints identified. AI agent optimized allocation across product lines based on demand priority, profit margins, and customer commitments.',
      'EMERGENCY_REROUTING': 'Disruption detected in primary route. AI agent immediately implemented alternative routing to minimize delivery delays and maintain customer service levels.',
      'COST_OPTIMIZATION': 'Cost variance threshold exceeded. AI agent identified optimization opportunities and implemented cost reduction measures while maintaining quality standards.',
      'DEMAND_ALLOCATION': 'Demand spike detected in multiple regions. AI agent optimized allocation strategy to maximize fill rates and minimize expedited shipping costs.',
      'QUALITY_ESCALATION': 'Quality threshold breach detected. AI agent initiated escalation protocol and implemented containment measures to prevent customer impact.'
    };
    return descriptions[type] || 'Automated decision made by AI agent based on predefined criteria and real-time data analysis.';
  }

  getDecisionAgent(type, agents) {
    const agentMapping = {
      'ROUTE_OPTIMIZATION': 'route-optimizer',
      'SUPPLIER_SELECTION': 'supplier-communicator',
      'INVENTORY_REBALANCING': 'inventory-monitor',
      'CAPACITY_ALLOCATION': 'cost-optimizer',
      'EMERGENCY_REROUTING': 'exception-handler',
      'COST_OPTIMIZATION': 'cost-optimizer',
      'DEMAND_ALLOCATION': 'demand-predictor',
      'QUALITY_ESCALATION': 'exception-handler'
    };
    return agentMapping[type] || agents[0]?.id || 'system';
  }

  calculateDecisionImpact(type) {
    const impacts = {
      'ROUTE_OPTIMIZATION': { cost: -1200, time: -45, quality: 0 },
      'SUPPLIER_SELECTION': { cost: 800, time: 0, quality: 5 },
      'INVENTORY_REBALANCING': { cost: -2500, time: 0, quality: 0 },
      'CAPACITY_ALLOCATION': { cost: -1800, time: -30, quality: 0 },
      'EMERGENCY_REROUTING': { cost: 3200, time: 120, quality: -2 },
      'COST_OPTIMIZATION': { cost: -4500, time: 0, quality: 0 },
      'DEMAND_ALLOCATION': { cost: -900, time: -15, quality: 3 },
      'QUALITY_ESCALATION': { cost: 1500, time: 60, quality: 8 }
    };
    return impacts[type] || { cost: 0, time: 0, quality: 0 };
  }

  calculateActualImpact(type) {
    const expected = this.calculateDecisionImpact(type);
    const variance = 0.8 + Math.random() * 0.4; // 80-120% of expected
    return {
      cost: Math.round(expected.cost * variance),
      time: Math.round(expected.time * variance),
      quality: Math.round(expected.quality * variance)
    };
  }

  getDecisionCriteria(type) {
    const criteria = {
      'ROUTE_OPTIMIZATION': ['Total cost', 'Delivery time', 'Fuel efficiency', 'Traffic conditions'],
      'SUPPLIER_SELECTION': ['Quality score', 'Delivery performance', 'Cost competitiveness', 'Capacity availability'],
      'INVENTORY_REBALANCING': ['Stock levels', 'Demand forecast', 'Transfer costs', 'Lead times'],
      'CAPACITY_ALLOCATION': ['Demand priority', 'Profit margins', 'Customer commitments', 'Resource availability'],
      'EMERGENCY_REROUTING': ['Delivery urgency', 'Alternative routes', 'Cost impact', 'Customer communication'],
      'COST_OPTIMIZATION': ['Cost variance', 'Quality impact', 'Implementation effort', 'Risk assessment'],
      'DEMAND_ALLOCATION': ['Regional demand', 'Inventory availability', 'Shipping costs', 'Service levels'],
      'QUALITY_ESCALATION': ['Quality threshold', 'Customer impact', 'Containment measures', 'Root cause analysis']
    };
    return criteria[type] || ['Cost', 'Time', 'Quality', 'Risk'];
  }

  getDecisionAlternatives(type) {
    const alternatives = {
      'ROUTE_OPTIMIZATION': ['Direct route', 'Hub consolidation', 'Multi-stop optimization'],
      'SUPPLIER_SELECTION': ['Primary supplier', 'Backup supplier A', 'Backup supplier B'],
      'INVENTORY_REBALANCING': ['No action', 'Partial transfer', 'Full rebalancing'],
      'CAPACITY_ALLOCATION': ['Current allocation', 'Priority-based', 'Profit-optimized'],
      'EMERGENCY_REROUTING': ['Wait for resolution', 'Alternative route A', 'Alternative route B'],
      'COST_OPTIMIZATION': ['Status quo', 'Gradual optimization', 'Aggressive cost cutting'],
      'DEMAND_ALLOCATION': ['Equal distribution', 'Demand-based', 'Profit-optimized'],
      'QUALITY_ESCALATION': ['Continue monitoring', 'Immediate escalation', 'Containment first']
    };
    return alternatives[type] || ['Option A', 'Option B', 'Option C'];
  }

  getDecisionRiskLevel(type) {
    const riskLevels = {
      'ROUTE_OPTIMIZATION': 'LOW',
      'SUPPLIER_SELECTION': 'MEDIUM',
      'INVENTORY_REBALANCING': 'LOW',
      'CAPACITY_ALLOCATION': 'MEDIUM',
      'EMERGENCY_REROUTING': 'HIGH',
      'COST_OPTIMIZATION': 'MEDIUM',
      'DEMAND_ALLOCATION': 'LOW',
      'QUALITY_ESCALATION': 'HIGH'
    };
    return riskLevels[type] || 'MEDIUM';
  }

  getDecisionCategory(type) {
    const categories = {
      'ROUTE_OPTIMIZATION': 'Logistics',
      'SUPPLIER_SELECTION': 'Procurement',
      'INVENTORY_REBALANCING': 'Inventory',
      'CAPACITY_ALLOCATION': 'Operations',
      'EMERGENCY_REROUTING': 'Exception Handling',
      'COST_OPTIMIZATION': 'Financial',
      'DEMAND_ALLOCATION': 'Planning',
      'QUALITY_ESCALATION': 'Quality'
    };
    return categories[type] || 'General';
  }

  // Calculate agent performance metrics
  calculateAgentMetrics(agents, tickets, communications, decisions) {
    const totalAgents = agents.length;
    const activeAgents = agents.filter(a => a.status === 'ACTIVE').length;
    const activeTickets = tickets.filter(t => ['OPEN', 'IN_PROGRESS'].includes(t.status)).length;
    const resolvedTickets = tickets.filter(t => t.status === 'RESOLVED').length;
    const automatedDecisions = decisions.filter(d => d.status === 'IMPLEMENTED').length;
    const pendingCommunications = communications.filter(c => c.status === 'PENDING').length;

    const avgResponseTime = communications.reduce((sum, c) => sum + c.estimatedResponseTime, 0) / communications.length;
    const avgAgentSuccessRate = agents.reduce((sum, a) => sum + a.successRate, 0) / agents.length;
    const totalActionsPerformed = agents.reduce((sum, a) => sum + a.actionsPerformed, 0);

    return {
      totalAgents,
      activeAgents,
      activeTickets,
      resolvedTickets,
      automatedDecisions,
      pendingCommunications,
      avgResponseTime: Math.round(avgResponseTime),
      avgAgentSuccessRate: Math.round(avgAgentSuccessRate * 100),
      totalActionsPerformed,
      ticketResolutionRate: resolvedTickets / tickets.length * 100,
      automationRate: automatedDecisions / decisions.length * 100,
      communicationSuccessRate: communications.filter(c => c.status === 'SENT').length / communications.length * 100
    };
  }

  // Generate recommendations for agent optimization
  async generateAgentRecommendations(metrics, supplyChainData) {
    if (this.llmEnabled) {
      const prompt = `Analyze the following AI agent performance metrics and supply chain data to generate actionable recommendations for optimization.

      Agent Performance Metrics:
      - Total Agents: ${metrics.totalAgents}
      - Active Agents: ${metrics.activeAgents}
      - Ticket Resolution Rate: ${metrics.ticketResolutionRate?.toFixed(1) || 0}%
      - Average Response Time: ${metrics.avgResponseTime} hours
      - Automation Rate: ${metrics.automationRate?.toFixed(1) || 0}%
      - Active Tickets: ${metrics.activeTickets}
      - Communication Success Rate: ${metrics.communicationSuccessRate?.toFixed(1) || 0}%
      - Total Actions Performed: ${metrics.totalActionsPerformed}

      Supply Chain Context:
      - Data Points: ${supplyChainData?.data?.length || 0}
      - Network Locations: ${supplyChainData?.echelon?.length || 0}
      - Active Orders: ${supplyChainData?.orders?.length || 0}

      Generate 2-4 specific, actionable recommendations to improve agent performance and supply chain automation. Each recommendation should include:
      1. Priority level (HIGH/MEDIUM/LOW)
      2. Specific issue identified
      3. Clear action to take
      4. Expected impact

      Format as JSON array with objects containing: type, priority, title, description, action`;

      const systemMessage = "You are an expert AI systems analyst specializing in supply chain automation. Analyze performance data and provide specific, actionable recommendations to optimize AI agent effectiveness and supply chain operations.";

      const geminiRecommendations = await this.callGemini(prompt, systemMessage);
      if (geminiRecommendations) {
        try {
          const parsed = JSON.parse(geminiRecommendations);
          if (Array.isArray(parsed)) {
            return parsed;
          }
        } catch (error) {
          console.log('Failed to parse Gemini recommendations, using fallback');
        }
      }
    }

    // Fallback recommendations
    const recommendations = [];

    if (metrics.ticketResolutionRate < 80) {
      recommendations.push({
        type: 'PERFORMANCE',
        priority: 'HIGH',
        title: 'Improve Ticket Resolution Rate',
        description: `Current resolution rate is ${metrics.ticketResolutionRate?.toFixed(1) || 0}%`,
        action: 'Consider adding more specialized agents or improving automation rules'
      });
    }

    if (metrics.avgResponseTime > 12) {
      recommendations.push({
        type: 'EFFICIENCY',
        priority: 'MEDIUM',
        title: 'Reduce Response Time',
        description: `Average response time is ${metrics.avgResponseTime} hours`,
        action: 'Optimize agent workflows and add parallel processing capabilities'
      });
    }

    if (metrics.automationRate < 70) {
      recommendations.push({
        type: 'AUTOMATION',
        priority: 'MEDIUM',
        title: 'Increase Automation Rate',
        description: `Only ${metrics.automationRate?.toFixed(1) || 0}% of decisions are automated`,
        action: 'Expand agent decision-making capabilities and reduce manual approvals'
      });
    }

    if (metrics.activeTickets > 10) {
      recommendations.push({
        type: 'CAPACITY',
        priority: 'HIGH',
        title: 'Address High Ticket Volume',
        description: `${metrics.activeTickets} tickets are currently active`,
        action: 'Scale agent capacity or implement proactive monitoring to prevent issues'
      });
    }

    return recommendations;
  }

  // Execute agent actions with autonomous workflow
  async executeAgentAction(agentId, action, params, currentData) {
    const updatedData = { ...currentData };
    
    // Update agent last action time
    const agentIndex = updatedData.agents.findIndex(a => a.id === agentId);
    if (agentIndex !== -1) {
      updatedData.agents[agentIndex].lastAction = new Date().toISOString();
      updatedData.agents[agentIndex].actionsPerformed += 1;
    }

    // Add new ticket, communication, or decision based on action
    switch (action) {
      case 'CREATE_TICKET':
        const newTicket = await this.createTicketWithResolution(agentId, params, updatedData);
        updatedData.tickets.unshift(newTicket);
        
        // Trigger autonomous agent response
        setTimeout(() => {
          this.processTicketAutonomously(newTicket.id, updatedData);
        }, 2000); // 2 second delay to simulate processing time
        break;

      case 'SEND_COMMUNICATION':
        const newCommunication = await this.createCommunicationWithFollowup(agentId, params, updatedData);
        updatedData.communications.unshift(newCommunication);
        break;

      case 'MAKE_DECISION':
        const newDecision = await this.createDecisionWithImplementation(agentId, params, updatedData);
        updatedData.decisions.unshift(newDecision);
        break;
    }

    // Recalculate metrics
    updatedData.metrics = this.calculateAgentMetrics(
      updatedData.agents,
      updatedData.tickets,
      updatedData.communications,
      updatedData.decisions
    );

    return updatedData;
  }

  // Create ticket with automatic resolution workflow
  async createTicketWithResolution(agentId, params, currentData) {
    const ticketTitle = await this.generateTicketTitle(params.type || 'GENERAL_ISSUE', currentData);
    const ticketDescription = await this.generateTicketDescription(params.type || 'GENERAL_ISSUE', currentData);
    
    const newTicket = {
      id: `TKT${String(this.ticketCounter++).padStart(4, '0')}`,
      type: params.type || 'GENERAL_ISSUE',
      title: ticketTitle,
      description: ticketDescription,
      priority: params.priority || 'MEDIUM',
      status: 'OPEN',
      createdBy: agentId,
      assignedTo: this.getResponsibleAgent(params.type || 'GENERAL_ISSUE', currentData.agents),
      createdDate: new Date().toISOString(),
      updatedDate: new Date().toISOString(),
      category: params.category || this.getTicketCategory(params.type || 'GENERAL_ISSUE'),
      affectedSKUs: params.affectedSKUs || this.getAffectedSKUs(params.type || 'GENERAL_ISSUE', currentData),
      affectedLocations: params.affectedLocations || this.getAffectedLocations(params.type || 'GENERAL_ISSUE', currentData),
      estimatedImpact: params.estimatedImpact || this.calculateTicketImpact(params.type || 'GENERAL_ISSUE', params.priority || 'MEDIUM'),
      automatedActions: await this.generateAutomatedActions(params.type || 'GENERAL_ISSUE', currentData),
      tags: ['automated', 'ai-generated'],
      resolutionPlan: await this.generateResolutionPlan(params.type || 'GENERAL_ISSUE', currentData),
      estimatedResolutionTime: this.calculateEstimatedResolutionTime(params.type || 'GENERAL_ISSUE', params.priority || 'MEDIUM')
    };

    return newTicket;
  }

  // Get the most appropriate agent for a ticket type
  getResponsibleAgent(ticketType, agents) {
    const agentMapping = {
      'LOW_INVENTORY': 'inventory-monitor',
      'SUPPLIER_DELAY': 'supplier-communicator',
      'QUALITY_ISSUE': 'exception-handler',
      'DEMAND_SPIKE': 'demand-predictor',
      'CAPACITY_CONSTRAINT': 'cost-optimizer',
      'COST_VARIANCE': 'cost-optimizer',
      'DELIVERY_EXCEPTION': 'route-optimizer',
      'FORECAST_DEVIATION': 'demand-predictor'
    };
    
    const preferredAgentId = agentMapping[ticketType];
    const agent = agents.find(a => a.id === preferredAgentId);
    return agent ? agent.id : agents[0]?.id || 'system';
  }

  // Generate AI-powered automated actions
  async generateAutomatedActions(ticketType, currentData) {
    if (this.llmEnabled) {
      const prompt = `Generate 3-5 specific automated actions for resolving a ${ticketType} supply chain issue.
      
      Context:
      - Issue Type: ${ticketType}
      - Available Data: ${currentData?.data?.length || 0} data points
      - Network Locations: ${currentData?.echelon?.length || 0}
      
      Actions should be:
      1. Specific and actionable
      2. Technically feasible
      3. Prioritized by impact
      4. Include timeframes where relevant
      
      Return as a JSON array of strings.`;
      
      const systemMessage = "You are an expert supply chain operations manager. Generate specific, actionable steps that AI agents can take to resolve supply chain issues efficiently.";
      
      const geminiActions = await this.callGemini(prompt, systemMessage);
      if (geminiActions) {
        try {
          const parsed = JSON.parse(geminiActions);
          if (Array.isArray(parsed)) {
            return parsed;
          }
        } catch (error) {
          console.log('Failed to parse Gemini actions, using fallback');
        }
      }
    }

    // Fallback actions
    return this.getAutomatedActions(ticketType);
  }

  // Generate AI-powered resolution plan
  async generateResolutionPlan(ticketType, currentData) {
    if (this.llmEnabled) {
      const prompt = `Create a detailed resolution plan for a ${ticketType} supply chain issue.
      
      Context:
      - Issue Type: ${ticketType}
      - Affected SKUs: ${this.getAffectedSKUs(ticketType, currentData).join(', ')}
      - Affected Locations: ${this.getAffectedLocations(ticketType, currentData).join(', ')}
      
      Plan should include:
      1. Immediate actions (0-2 hours)
      2. Short-term actions (2-24 hours)
      3. Long-term prevention (1-7 days)
      4. Success metrics
      5. Escalation triggers
      
      Format as structured text with clear sections.`;
      
      const systemMessage = "You are an expert supply chain crisis manager. Create comprehensive, actionable resolution plans that address both immediate issues and long-term prevention.";
      
      const geminiPlan = await this.callGemini(prompt, systemMessage);
      if (geminiPlan) {
        return geminiPlan.trim();
      }
    }

    // Fallback plan
    return `Resolution Plan for ${ticketType}:\n\n1. Immediate Assessment (0-2h)\n- Analyze current impact\n- Identify root cause\n- Notify stakeholders\n\n2. Short-term Actions (2-24h)\n- Implement containment measures\n- Execute corrective actions\n- Monitor progress\n\n3. Long-term Prevention (1-7d)\n- Update processes\n- Implement monitoring\n- Document lessons learned`;
  }

  // Calculate estimated resolution time
  calculateEstimatedResolutionTime(ticketType, priority) {
    const baseHours = {
      'LOW_INVENTORY': 4,
      'SUPPLIER_DELAY': 24,
      'QUALITY_ISSUE': 48,
      'DEMAND_SPIKE': 8,
      'CAPACITY_CONSTRAINT': 72,
      'COST_VARIANCE': 24,
      'DELIVERY_EXCEPTION': 12,
      'FORECAST_DEVIATION': 48
    };

    const priorityMultiplier = {
      'CRITICAL': 0.5,
      'HIGH': 0.7,
      'MEDIUM': 1.0,
      'LOW': 1.5
    };

    const hours = (baseHours[ticketType] || 24) * (priorityMultiplier[priority] || 1.0);
    return Math.round(hours);
  }

  // Process ticket autonomously
  async processTicketAutonomously(ticketId, currentData) {
    console.log(`🤖 Agent autonomously processing ticket ${ticketId}`);
    
    const ticket = currentData.tickets.find(t => t.id === ticketId);
    if (!ticket || ticket.status !== 'OPEN') return;

    // Simulate agent picking up the ticket
    const assignedAgent = currentData.agents.find(a => a.id === ticket.assignedTo);
    if (!assignedAgent) return;

    // Update ticket status to IN_PROGRESS
    ticket.status = 'IN_PROGRESS';
    ticket.updatedDate = new Date().toISOString();
    ticket.processingStarted = new Date().toISOString();

    // Generate progress updates
    const progressUpdates = await this.generateProgressUpdates(ticket, currentData);
    ticket.progressUpdates = progressUpdates;

    // Simulate resolution process
    setTimeout(async () => {
      await this.resolveTicketAutonomously(ticketId, currentData);
    }, 5000); // 5 seconds to simulate processing

    // Update agent activity
    assignedAgent.lastAction = new Date().toISOString();
    assignedAgent.actionsPerformed += 1;

    console.log(`🎯 Agent ${assignedAgent.name} started processing ${ticket.type} ticket`);
  }

  // Generate progress updates for ticket resolution
  async generateProgressUpdates(ticket, currentData) {
    if (this.llmEnabled) {
      const prompt = `Generate 2-3 realistic progress updates for resolving a ${ticket.type} ticket.
      
      Ticket Details:
      - Type: ${ticket.type}
      - Priority: ${ticket.priority}
      - Affected SKUs: ${ticket.affectedSKUs.join(', ')}
      - Affected Locations: ${ticket.affectedLocations.join(', ')}
      
      Updates should show:
      1. Investigation progress
      2. Actions being taken
      3. Intermediate results
      
      Format as JSON array with objects containing: timestamp, status, description, agent`;
      
      const systemMessage = "You are an AI agent providing realistic progress updates on supply chain issue resolution. Show logical progression from investigation to resolution.";
      
      const geminiUpdates = await this.callGemini(prompt, systemMessage);
      if (geminiUpdates) {
        try {
          const parsed = JSON.parse(geminiUpdates);
          if (Array.isArray(parsed)) {
            return parsed.map(update => ({
              ...update,
              timestamp: new Date().toISOString(),
              agent: ticket.assignedTo
            }));
          }
        } catch (error) {
          console.log('Failed to parse progress updates, using fallback');
        }
      }
    }

    // Fallback progress updates
    return [
      {
        timestamp: new Date().toISOString(),
        status: 'INVESTIGATING',
        description: `Analyzing ${ticket.type} impact on ${ticket.affectedSKUs.join(', ')}`,
        agent: ticket.assignedTo
      },
      {
        timestamp: new Date(Date.now() + 2000).toISOString(),
        status: 'ACTING',
        description: 'Implementing corrective measures and notifying stakeholders',
        agent: ticket.assignedTo
      }
    ];
  }

  // Resolve ticket autonomously
  async resolveTicketAutonomously(ticketId, currentData) {
    const ticket = currentData.tickets.find(t => t.id === ticketId);
    if (!ticket) return;

    // Generate resolution summary
    const resolutionSummary = await this.generateResolutionSummary(ticket, currentData);
    
    // Update ticket to resolved
    ticket.status = 'RESOLVED';
    ticket.resolvedDate = new Date().toISOString();
    ticket.updatedDate = new Date().toISOString();
    ticket.resolutionSummary = resolutionSummary;
    ticket.actualResolutionTime = Math.round((new Date() - new Date(ticket.processingStarted)) / (1000 * 60)); // minutes

    // Create follow-up actions if needed
    const followUpActions = await this.generateFollowUpActions(ticket, currentData);
    if (followUpActions.length > 0) {
      ticket.followUpActions = followUpActions;
      
      // Automatically execute some follow-up actions
      for (const action of followUpActions.slice(0, 2)) { // Execute first 2 actions
        if (action.type === 'SEND_COMMUNICATION') {
          await this.executeFollowUpCommunication(action, ticket, currentData);
        } else if (action.type === 'MAKE_DECISION') {
          await this.executeFollowUpDecision(action, ticket, currentData);
        }
      }
    }

    console.log(`✅ Ticket ${ticketId} resolved autonomously: ${ticket.type}`);
  }

  // Generate resolution summary
  async generateResolutionSummary(ticket, currentData) {
    if (this.llmEnabled) {
      const prompt = `Generate a professional resolution summary for a resolved ${ticket.type} ticket.
      
      Ticket Details:
      - Type: ${ticket.type}
      - Priority: ${ticket.priority}
      - Processing Time: ${ticket.actualResolutionTime || 5} minutes
      - Affected Resources: ${ticket.affectedSKUs.join(', ')} at ${ticket.affectedLocations.join(', ')}
      
      Summary should include:
      1. Root cause identified
      2. Actions taken
      3. Results achieved
      4. Prevention measures implemented
      
      Keep it concise but comprehensive (2-3 sentences).`;
      
      const systemMessage = "You are an expert supply chain operations manager documenting successful issue resolution. Provide clear, professional summaries that demonstrate effective problem-solving.";
      
      const geminiSummary = await this.callGemini(prompt, systemMessage);
      if (geminiSummary) {
        return geminiSummary.trim();
      }
    }

    // Fallback summary
    return `Successfully resolved ${ticket.type} issue affecting ${ticket.affectedSKUs.join(', ')} at ${ticket.affectedLocations.join(', ')}. Root cause identified and corrective actions implemented. Monitoring systems updated to prevent recurrence.`;
  }

  // Generate follow-up actions
  async generateFollowUpActions(ticket, currentData) {
    const actions = [];
    
    // Generate supplier communication if needed
    if (['SUPPLIER_DELAY', 'QUALITY_ISSUE'].includes(ticket.type)) {
      actions.push({
        type: 'SEND_COMMUNICATION',
        communicationType: 'RESOLUTION_CONFIRMATION',
        supplier: 'Primary Supplier',
        priority: 'MEDIUM',
        description: `Confirm resolution of ${ticket.type} with supplier`
      });
    }

    // Generate preventive decision if needed
    if (['LOW_INVENTORY', 'CAPACITY_CONSTRAINT'].includes(ticket.type)) {
      actions.push({
        type: 'MAKE_DECISION',
        decisionType: 'PREVENTIVE_MEASURE',
        priority: 'LOW',
        description: `Implement preventive measures for ${ticket.type}`
      });
    }

    return actions;
  }

  // Execute follow-up communication
  async executeFollowUpCommunication(action, ticket, currentData) {
    const communication = {
      id: `COMM${String(this.communicationCounter++).padStart(4, '0')}`,
      type: action.communicationType,
      supplier: action.supplier,
      subject: `Resolution Confirmation - ${ticket.type} Issue`,
      content: `Dear ${action.supplier} Team,\n\nWe are pleased to confirm that the ${ticket.type} issue has been successfully resolved. All affected operations have returned to normal.\n\nThank you for your cooperation during the resolution process.\n\nBest regards,\nAI Resolution Agent`,
      sentDate: new Date().toISOString(),
      status: 'SENT',
      priority: action.priority,
      generatedBy: ticket.assignedTo,
      responseExpected: false,
      category: 'Resolution',
      relatedTicket: ticket.id
    };

    currentData.communications.unshift(communication);
    console.log(`📧 Follow-up communication sent for ticket ${ticket.id}`);
  }

  // Execute follow-up decision
  async executeFollowUpDecision(action, ticket, currentData) {
    const decision = {
      id: `DEC${String(this.decisionCounter++).padStart(4, '0')}`,
      type: action.decisionType,
      title: `Preventive Measures - ${ticket.type}`,
      description: `Implemented preventive measures to avoid future ${ticket.type} incidents based on root cause analysis.`,
      madeBy: ticket.assignedTo,
      madeDate: new Date().toISOString(),
      status: 'IMPLEMENTED',
      confidence: 90,
      expectedImpact: { cost: -500, time: 0, quality: 2 },
      riskLevel: 'LOW',
      category: 'Prevention',
      relatedTicket: ticket.id
    };

    currentData.decisions.unshift(decision);
    console.log(`🎯 Follow-up decision made for ticket ${ticket.id}`);
  }

  // Create communication with automatic follow-up
  async createCommunicationWithFollowup(agentId, params, currentData) {
    const communicationSubject = await this.generateCommunicationSubject(params.type || 'GENERAL_INQUIRY', params.supplier || 'Default Supplier');
    const communicationContent = await this.generateCommunicationContent(params.type || 'GENERAL_INQUIRY', params.supplier || 'Default Supplier', currentData);
    
    const newCommunication = {
      id: `COMM${String(this.communicationCounter++).padStart(4, '0')}`,
      type: params.type || 'GENERAL_INQUIRY',
      supplier: params.supplier || 'Default Supplier',
      subject: communicationSubject,
      content: communicationContent,
      sentDate: new Date().toISOString(),
      status: 'SENT',
      priority: params.priority || 'MEDIUM',
      generatedBy: agentId,
      responseExpected: true,
      responseReceived: false,
      category: params.category || this.getCommunicationCategory(params.type || 'GENERAL_INQUIRY'),
      attachments: this.getCommunicationAttachments(params.type || 'GENERAL_INQUIRY'),
      followUpRequired: Math.random() > 0.7,
      estimatedResponseTime: Math.floor(Math.random() * 24) + 4 // 4-28 hours
    };

    // Schedule automatic follow-up if no response received
    if (newCommunication.responseExpected) {
      setTimeout(() => {
        this.scheduleFollowUpCommunication(newCommunication.id, currentData);
      }, 10000); // 10 seconds for demo (would be hours in production)
    }

    return newCommunication;
  }

  // Create decision with automatic implementation
  async createDecisionWithImplementation(agentId, params, currentData) {
    const decisionTitle = await this.generateDecisionTitle(params.type || 'GENERAL_DECISION');
    const decisionDescription = await this.generateDecisionDescription(params.type || 'GENERAL_DECISION', currentData);
    
    const newDecision = {
      id: `DEC${String(this.decisionCounter++).padStart(4, '0')}`,
      type: params.type || 'GENERAL_DECISION',
      title: decisionTitle,
      description: decisionDescription,
      madeBy: agentId,
      madeDate: new Date().toISOString(),
      status: 'PENDING',
      confidence: params.confidence || (75 + Math.random() * 24), // 75-99%
      expectedImpact: params.expectedImpact || this.calculateDecisionImpact(params.type || 'GENERAL_DECISION'),
      actualImpact: null,
      criteria: this.getDecisionCriteria(params.type || 'GENERAL_DECISION'),
      alternatives: this.getDecisionAlternatives(params.type || 'GENERAL_DECISION'),
      riskLevel: params.riskLevel || this.getDecisionRiskLevel(params.type || 'GENERAL_DECISION'),
      approvalRequired: Math.random() > 0.6,
      approvedBy: Math.random() > 0.5 ? 'system' : 'human_supervisor',
      executionTime: Math.floor(Math.random() * 300) + 30, // 30-330 seconds
      category: params.category || this.getDecisionCategory(params.type || 'GENERAL_DECISION'),
      implementationSteps: await this.generateImplementationSteps(params.type || 'GENERAL_DECISION', currentData)
    };

    // Auto-implement the decision after a short delay
    setTimeout(() => {
      this.implementDecisionAutomatically(newDecision.id, currentData);
    }, 3000); // 3 seconds for demo

    return newDecision;
  }

  // Generate implementation steps for decisions
  async generateImplementationSteps(decisionType, currentData) {
    if (this.llmEnabled) {
      const prompt = `Generate 3-5 specific implementation steps for a ${decisionType} supply chain decision.
      
      Context:
      - Decision Type: ${decisionType}
      - Available Data: ${currentData?.data?.length || 0} data points
      - Network Locations: ${currentData?.echelon?.length || 0}
      
      Steps should be:
      1. Actionable and specific
      2. Sequentially ordered
      3. Include timeframes
      4. Technically feasible
      
      Return as JSON array of strings.`;
      
      const systemMessage = "You are an expert supply chain operations manager. Generate specific, actionable implementation steps for supply chain decisions.";
      
      const geminiSteps = await this.callGemini(prompt, systemMessage);
      if (geminiSteps) {
        try {
          const parsed = JSON.parse(geminiSteps);
          if (Array.isArray(parsed)) {
            return parsed;
          }
        } catch (error) {
          console.log('Failed to parse implementation steps, using fallback');
        }
      }
    }

    // Fallback implementation steps
    const stepTemplates = {
      'ROUTE_OPTIMIZATION': [
        'Analyze current route performance and costs',
        'Identify alternative routing options',
        'Calculate cost-benefit analysis for each route',
        'Implement optimal route selection',
        'Monitor performance and adjust as needed'
      ],
      'SUPPLIER_SELECTION': [
        'Evaluate current supplier performance metrics',
        'Identify and qualify alternative suppliers',
        'Conduct cost and quality comparison analysis',
        'Negotiate terms with selected supplier',
        'Implement supplier transition plan'
      ],
      'INVENTORY_REBALANCING': [
        'Analyze current inventory distribution',
        'Calculate optimal stock levels per location',
        'Generate transfer orders between locations',
        'Execute inventory movements',
        'Update safety stock parameters'
      ]
    };

    return stepTemplates[decisionType] || [
      'Analyze current situation and requirements',
      'Develop implementation plan',
      'Execute planned actions',
      'Monitor results and performance',
      'Adjust strategy as needed'
    ];
  }

  // Implement decision automatically
  async implementDecisionAutomatically(decisionId, currentData) {
    const decision = currentData.decisions.find(d => d.id === decisionId);
    if (!decision || decision.status !== 'PENDING') return;

    console.log(`🎯 Auto-implementing decision ${decisionId}: ${decision.type}`);

    // Update decision status
    decision.status = 'IMPLEMENTED';
    decision.implementedDate = new Date().toISOString();
    decision.actualImpact = this.calculateActualImpact(decision.type);
    decision.implementationNotes = await this.generateImplementationNotes(decision, currentData);

    // Update agent activity
    const agent = currentData.agents.find(a => a.id === decision.madeBy);
    if (agent) {
      agent.lastAction = new Date().toISOString();
      agent.actionsPerformed += 1;
    }

    console.log(`✅ Decision ${decisionId} implemented successfully`);
  }

  // Generate implementation notes
  async generateImplementationNotes(decision, currentData) {
    if (this.llmEnabled) {
      const prompt = `Generate professional implementation notes for a completed ${decision.type} decision.
      
      Decision Details:
      - Type: ${decision.type}
      - Confidence: ${decision.confidence}%
      - Risk Level: ${decision.riskLevel}
      - Expected Impact: ${JSON.stringify(decision.expectedImpact)}
      
      Notes should include:
      1. What was implemented
      2. How it was executed
      3. Initial results observed
      4. Next steps or monitoring required
      
      Keep it concise and professional (2-3 sentences).`;
      
      const systemMessage = "You are an expert supply chain operations manager documenting successful decision implementation. Provide clear, professional notes that demonstrate effective execution.";
      
      const geminiNotes = await this.callGemini(prompt, systemMessage);
      if (geminiNotes) {
        return geminiNotes.trim();
      }
    }

    // Fallback implementation notes
    return `Successfully implemented ${decision.type} decision with ${decision.confidence}% confidence. All planned actions executed according to schedule. Monitoring systems activated to track performance and impact.`;
  }

  // Schedule follow-up communication
  async scheduleFollowUpCommunication(communicationId, currentData) {
    const communication = currentData.communications.find(c => c.id === communicationId);
    if (!communication || communication.responseReceived) return;

    console.log(`📧 Scheduling follow-up for communication ${communicationId}`);

    // Simulate response received (70% chance)
    if (Math.random() > 0.3) {
      communication.responseReceived = true;
      communication.responseDate = new Date().toISOString();
      communication.responseContent = await this.generateSupplierResponse(communication, currentData);
      console.log(`📨 Response received for communication ${communicationId}`);
    } else {
      // Create follow-up communication
      const followUpComm = {
        id: `COMM${String(this.communicationCounter++).padStart(4, '0')}`,
        type: 'FOLLOW_UP',
        supplier: communication.supplier,
        subject: `Follow-up: ${communication.subject}`,
        content: `Dear ${communication.supplier} Team,\n\nWe are following up on our previous communication regarding ${communication.type.replace('_', ' ').toLowerCase()}. We have not yet received a response and would appreciate an update.\n\nOriginal Message Date: ${new Date(communication.sentDate).toLocaleDateString()}\nReference: ${communication.id}\n\nPlease respond at your earliest convenience.\n\nBest regards,\nAI Communication Agent`,
        sentDate: new Date().toISOString(),
        status: 'SENT',
        priority: 'HIGH',
        generatedBy: communication.generatedBy,
        responseExpected: true,
        category: 'Follow-up',
        originalCommunication: communication.id
      };

      currentData.communications.unshift(followUpComm);
      console.log(`📧 Follow-up communication sent: ${followUpComm.id}`);
    }
  }

  // Generate supplier response simulation
  async generateSupplierResponse(communication, currentData) {
    if (this.llmEnabled) {
      const prompt = `Generate a realistic supplier response to the following communication:
      
      Original Communication:
      - Type: ${communication.type}
      - Subject: ${communication.subject}
      - Supplier: ${communication.supplier}
      - Priority: ${communication.priority}
      
      Response should be:
      1. Professional and business-appropriate
      2. Address the original request
      3. Provide relevant information or commitments
      4. Include next steps if applicable
      
      Keep it concise and realistic.`;
      
      const systemMessage = "You are a professional supplier representative responding to supply chain communications. Provide helpful, realistic responses that address the customer's needs.";
      
      const geminiResponse = await this.callGemini(prompt, systemMessage);
      if (geminiResponse) {
        return geminiResponse.trim();
      }
    }

    // Fallback supplier responses
    const responseTemplates = {
      'ORDER_CONFIRMATION': `Thank you for your order. We confirm receipt and availability. Expected delivery date is ${new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString()}. We will provide tracking information once shipped.`,
      'DELIVERY_INQUIRY': `We apologize for the delay. The shipment is currently in transit and expected to arrive by ${new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toLocaleDateString()}. We will provide updates if any changes occur.`,
      'QUALITY_CONCERN': `We take quality issues seriously and are investigating immediately. Our quality team will contact you within 24 hours to discuss corrective actions and prevention measures.`,
      'PRICE_NEGOTIATION': `Thank you for your interest in optimizing our partnership. We are prepared to discuss volume-based pricing and long-term contract benefits. Please let us know your availability for a commercial discussion.`,
      'CAPACITY_REQUEST': `We appreciate your growth projections and are committed to supporting your requirements. Our operations team is reviewing capacity options and will provide a detailed response within 48 hours.`
    };

    return responseTemplates[communication.type] || `Thank you for your communication. We have received your request and will respond with detailed information within 24-48 hours.`;
  }
}