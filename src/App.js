import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import DataUpload from './components/DataUpload';
import ForecastConfiguration from './components/ForecastConfiguration';
import ForecastResults from './components/ForecastResults';
import ModelPerformance from './components/ModelPerformance';
import InventoryOptimization from './components/InventoryOptimization';
import MultiEchelonView from './components/MultiEchelonView';
import OrderOrchestration from './components/OrderOrchestration';
import FulfillmentDashboard from './components/FulfillmentDashboard';
import AgenticAutomation from './components/AgenticAutomation';
import ErrorBoundary from './components/ErrorBoundary';
import TestButton from './components/TestButton';
import { ForecastingEngine } from './utils/forecastingEngine';
import { InventoryOptimizer } from './utils/inventoryOptimizer';
import { OrderOrchestrator } from './utils/orderOrchestrator';
import { AIAgentManager } from './utils/aiAgentManager';
import './App.css';
import './fix-chart-bars.css';

function App() {
  const [data, setData] = useState([]);
  const [forecastConfig, setForecastConfig] = useState({
    sku: '',
    location: '',
    horizon: 12,
    model: 'lstm'
  });
  const [forecasts, setForecasts] = useState([]);
  const [performance, setPerformance] = useState(null);
  const [inventoryOptimization, setInventoryOptimization] = useState(null);
  const [multiEchelonData, setMultiEchelonData] = useState([]);
  const [orders, setOrders] = useState([]);
  const [fulfillmentData, setFulfillmentData] = useState(null);
  const [agentData, setAgentData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('forecasting');

  const forecastingEngine = new ForecastingEngine();
  const inventoryOptimizer = new InventoryOptimizer();
  const orderOrchestrator = new OrderOrchestrator();
  const aiAgentManager = new AIAgentManager();

  // Auto-initialize agents when agents tab is accessed
  useEffect(() => {
    const initializeAgentsIfNeeded = async () => {
      if (activeTab === 'agents' && !agentData) {
        console.log('Auto-initializing agents...');
        try {
          const initialAgentData = await aiAgentManager.initializeAgents({
            data: data,
            forecasts: forecasts,
            inventory: inventoryOptimization,
            orders: orders,
            fulfillment: fulfillmentData,
            echelon: multiEchelonData
          });
          setAgentData(initialAgentData);
        } catch (error) {
          console.error('Error initializing agents:', error);
        }
      }
    };

    initializeAgentsIfNeeded();
  }, [activeTab, agentData, data, forecasts, inventoryOptimization, orders, fulfillmentData, multiEchelonData]);

  // Simulate real-time agent activity
  useEffect(() => {
    if (activeTab === 'agents' && agentData && agentData.agents && agentData.agents.length > 0) {
      const interval = setInterval(() => {
        // Randomly update agent last action times to simulate activity
        const updatedAgentData = { ...agentData };
        const randomAgentIndex = Math.floor(Math.random() * updatedAgentData.agents.length);
        
        if (Math.random() > 0.7) { // 30% chance of activity per interval
          updatedAgentData.agents[randomAgentIndex].lastAction = new Date().toISOString();
          updatedAgentData.agents[randomAgentIndex].actionsPerformed += 1;
          
          // Occasionally create new tickets/communications/decisions
          if (Math.random() > 0.9) { // 10% chance
            const actionTypes = ['CREATE_TICKET', 'SEND_COMMUNICATION', 'MAKE_DECISION'];
            const randomAction = actionTypes[Math.floor(Math.random() * actionTypes.length)];
            const agentId = updatedAgentData.agents[randomAgentIndex].id;
            
            const newAgentData = aiAgentManager.executeAgentAction(agentId, randomAction, {}, updatedAgentData);
            setAgentData(newAgentData);
          } else {
            setAgentData(updatedAgentData);
          }
        }
      }, 5000); // Update every 5 seconds

      return () => clearInterval(interval);
    }
  }, [activeTab, agentData]);

  const handleDataUpload = (uploadedData) => {
    setData(uploadedData);
  };

  const handleForecastGeneration = async () => {
    console.log('Generate Forecast button clicked!');
    console.log('Data length:', data.length);
    console.log('Forecast config:', forecastConfig);
    
    if (!data.length) {
      console.log('No data available for forecasting');
      return;
    }
    
    setIsLoading(true);
    try {
      const results = await forecastingEngine.generateForecast(data, forecastConfig);
      setForecasts(results.forecasts);
      setPerformance(results.performance);
      
      // Generate inventory optimization after forecasting
      const inventoryResults = await inventoryOptimizer.optimizeInventory(
        data, 
        results.forecasts, 
        forecastConfig
      );
      setInventoryOptimization(inventoryResults);
      
      // Generate multi-echelon data
      const echelonData = await inventoryOptimizer.generateMultiEchelonView(data);
      setMultiEchelonData(echelonData);
      
      // Generate sample orders and fulfillment data
      const sampleOrders = await orderOrchestrator.generateSampleOrders(data, echelonData);
      
      // Allocate orders automatically to generate meaningful fulfillment data
      const allocatedOrders = [];
      for (const order of sampleOrders) {
        const allocatedOrder = orderOrchestrator.allocateOrder(order.orderId, [order], echelonData);
        allocatedOrders.push(allocatedOrder[0]);
      }
      
      setOrders(allocatedOrders);
      
      const fulfillmentResults = await orderOrchestrator.processFulfillment(allocatedOrders, echelonData);
      setFulfillmentData(fulfillmentResults);
      
      // Initialize AI agents with current data
      const agentResults = await aiAgentManager.initializeAgents({
        data: data,
        forecasts: results.forecasts,
        inventory: inventoryResults,
        orders: allocatedOrders,
        fulfillment: fulfillmentResults,
        echelon: echelonData
      });
      setAgentData(agentResults);
      
    } catch (error) {
      console.error('Forecasting error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="App">
      <TestButton />
      <Header />
      
      {/* Navigation Tabs */}
      <div className="container">
        <div className="tab-navigation">
          <button 
            className={`tab-btn ${activeTab === 'forecasting' ? 'active' : ''}`}
            onClick={() => setActiveTab('forecasting')}
          >
            📈 Demand Forecasting
          </button>
          <button 
            className={`tab-btn ${activeTab === 'inventory' ? 'active' : ''}`}
            onClick={() => setActiveTab('inventory')}
          >
            📦 Inventory Optimization
          </button>
          <button 
            className={`tab-btn ${activeTab === 'multi-echelon' ? 'active' : ''}`}
            onClick={() => setActiveTab('multi-echelon')}
          >
            🏭 Multi-Echelon View
          </button>
          <button 
            className={`tab-btn ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            📋 Order Orchestration
          </button>
          <button 
            className={`tab-btn ${activeTab === 'fulfillment' ? 'active' : ''}`}
            onClick={() => setActiveTab('fulfillment')}
          >
            🚚 Fulfillment Dashboard
          </button>
          <button 
            className={`tab-btn ${activeTab === 'agents' ? 'active' : ''}`}
            onClick={() => setActiveTab('agents')}
          >
            🤖 AI Agents
          </button>
        </div>

        {activeTab === 'forecasting' && (
          <>
            <DataUpload onDataUpload={handleDataUpload} />
            <ForecastConfiguration 
              config={forecastConfig}
              onConfigChange={setForecastConfig}
              data={data}
              onGenerate={handleForecastGeneration}
              isLoading={isLoading}
            />
            
            {forecasts.length > 0 && (
              <ForecastResults forecasts={forecasts} config={forecastConfig} />
            )}
          </>
        )}

        {activeTab === 'inventory' && inventoryOptimization && (
          <InventoryOptimization 
            optimization={inventoryOptimization}
            forecasts={forecasts}
            config={forecastConfig}
          />
        )}

        {activeTab === 'multi-echelon' && multiEchelonData.length > 0 && (
          <MultiEchelonView 
            echelonData={multiEchelonData}
            onOptimize={(params) => inventoryOptimizer.optimizeMultiEchelon(params)}
          />
        )}

        {activeTab === 'orders' && (
          <OrderOrchestration 
            orders={orders}
            echelonData={multiEchelonData}
            onOrderCreate={(orderData) => {
              const newOrders = orderOrchestrator.createOrder(orderData, multiEchelonData);
              setOrders([...orders, ...newOrders]);
            }}
            onOrderAllocate={async (orderId) => {
              const updatedOrders = orderOrchestrator.allocateOrder(orderId, orders, multiEchelonData);
              setOrders(updatedOrders);
              
              // Update fulfillment data when orders are allocated
              const fulfillmentResults = await orderOrchestrator.processFulfillment(updatedOrders, multiEchelonData);
              setFulfillmentData(fulfillmentResults);
            }}
          />
        )}

        {activeTab === 'fulfillment' && (
          <FulfillmentDashboard 
            fulfillmentData={fulfillmentData || {
              shipments: [],
              metrics: {
                totalOrders: 0,
                fullyAllocated: 0,
                partiallyAllocated: 0,
                backordered: 0,
                splitShipments: 0,
                avgFulfillmentTime: 0,
                totalFulfillmentCost: 0,
                onTimeDelivery: 0
              },
              performanceIndicators: {
                fillRate: 0,
                perfectOrderRate: 0,
                splitShipmentRate: 0,
                backorderRate: 0,
                avgCostPerOrder: 0,
                fulfillmentEfficiency: 0
              },
              recommendations: []
            }}
            orders={orders}
            onShipmentUpdate={(shipmentId, status) => {
              if (fulfillmentData) {
                const updatedFulfillment = orderOrchestrator.updateShipmentStatus(shipmentId, status, fulfillmentData);
                setFulfillmentData(updatedFulfillment);
              }
            }}
            onGenerateSampleData={async () => {
              // Generate sample data if none exists
              if (!data.length) {
                // Create minimal sample data
                const sampleData = [];
                const skus = ['SKU001', 'SKU002', 'SKU003'];
                const locations = ['NYC', 'LA', 'CHI'];
                
                for (let i = 0; i < 30; i++) {
                  const date = new Date();
                  date.setDate(date.getDate() - i);
                  
                  skus.forEach(sku => {
                    locations.forEach(location => {
                      sampleData.push({
                        id: sampleData.length,
                        date: date.toISOString().split('T')[0],
                        sku,
                        location,
                        demand: Math.floor(Math.random() * 100) + 50,
                        price: 10 + Math.random() * 5,
                        promotion: Math.random() > 0.9,
                        seasonality: 1
                      });
                    });
                  });
                }
                
                setData(sampleData);
                
                // Generate echelon data
                const echelonData = await inventoryOptimizer.generateMultiEchelonView(sampleData);
                setMultiEchelonData(echelonData);
                
                // Generate and allocate orders
                const sampleOrders = await orderOrchestrator.generateSampleOrders(sampleData, echelonData);
                const allocatedOrders = [];
                
                for (const order of sampleOrders) {
                  const allocatedOrder = orderOrchestrator.allocateOrder(order.orderId, [order], echelonData);
                  allocatedOrders.push(allocatedOrder[0]);
                }
                
                setOrders(allocatedOrders);
                
                // Generate fulfillment data
                const fulfillmentResults = await orderOrchestrator.processFulfillment(allocatedOrders, echelonData);
                setFulfillmentData(fulfillmentResults);
              }
            }}
          />
        )}

        {activeTab === 'agents' && (
          <ErrorBoundary>
            <AgenticAutomation 
              aiAgentManager={aiAgentManager}
            />
          </ErrorBoundary>
        )}
      </div>
    </div>
  );
}

export default App;