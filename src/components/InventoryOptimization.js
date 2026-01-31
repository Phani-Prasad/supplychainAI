import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

const InventoryOptimization = ({ optimization, forecasts, config }) => {
  const [viewMode, setViewMode] = useState('overview');

  if (!optimization) return null;

  const getRiskColor = (risk) => {
    switch (risk) {
      case 'HIGH': return '#dc3545';
      case 'MEDIUM': return '#ffc107';
      case 'LOW': return '#28a745';
      default: return '#6c757d';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'HIGH': return '#dc3545';
      case 'MEDIUM': return '#fd7e14';
      case 'LOW': return '#20c997';
      default: return '#6c757d';
    }
  };

  const inventoryLevels = [
    { name: 'On Hand', value: optimization.currentInventory.onHand, color: '#667eea' },
    { name: 'On Order', value: optimization.currentInventory.onOrder, color: '#764ba2' },
    { name: 'Safety Stock', value: optimization.safetyStock, color: '#28a745' },
    { name: 'Reorder Point', value: optimization.reorderPoint, color: '#ffc107' }
  ];

  const costBreakdown = [
    { name: 'Ordering Cost', value: optimization.costs.annualOrderingCost, color: '#667eea' },
    { name: 'Holding Cost', value: optimization.costs.annualHoldingCost, color: '#764ba2' }
  ];

  const exportOptimizationReport = () => {
    const report = {
      sku: optimization.sku,
      location: optimization.location,
      timestamp: new Date().toISOString(),
      ...optimization
    };
    
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `inventory_optimization_${optimization.sku}_${optimization.location}.json`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h2>📦 Inventory Optimization</h2>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button 
              className={`btn ${viewMode === 'overview' ? '' : 'btn-secondary'}`}
              onClick={() => setViewMode('overview')}
              style={{ background: viewMode === 'overview' ? undefined : '#6c757d' }}
            >
              📊 Overview
            </button>
            <button 
              className={`btn ${viewMode === 'parameters' ? '' : 'btn-secondary'}`}
              onClick={() => setViewMode('parameters')}
              style={{ background: viewMode === 'parameters' ? undefined : '#6c757d' }}
            >
              ⚙️ Parameters
            </button>
            <button 
              className={`btn ${viewMode === 'costs' ? '' : 'btn-secondary'}`}
              onClick={() => setViewMode('costs')}
              style={{ background: viewMode === 'costs' ? undefined : '#6c757d' }}
            >
              💰 Cost Analysis
            </button>
            <button className="btn" onClick={exportOptimizationReport}>
              💾 Export Report
            </button>
          </div>
        </div>

        <div className={`status-indicator ${optimization.riskLevel === 'HIGH' ? 'status-warning' : 'status-success'}`}>
          Risk Level: {optimization.riskLevel} • Service Level: {(optimization.performance.serviceLevel * 100).toFixed(1)}%
        </div>
      </div>

      {viewMode === 'overview' && (
        <>
          {/* Key Metrics */}
          <div className="card">
            <h3>📈 Key Inventory Metrics</h3>
            <div className="metrics-grid">
              <div className="metric-card">
                <div className="metric-value" style={{ color: getRiskColor(optimization.riskLevel) }}>
                  {optimization.currentInventory.inventoryPosition}
                </div>
                <div className="metric-label">Current Position</div>
              </div>
              
              <div className="metric-card">
                <div className="metric-value">{optimization.safetyStock}</div>
                <div className="metric-label">Safety Stock</div>
              </div>
              
              <div className="metric-card">
                <div className="metric-value">{optimization.reorderPoint}</div>
                <div className="metric-label">Reorder Point</div>
              </div>
              
              <div className="metric-card">
                <div className="metric-value">{optimization.eoq}</div>
                <div className="metric-label">EOQ</div>
              </div>
              
              <div className="metric-card">
                <div className="metric-value">{optimization.maxStock}</div>
                <div className="metric-label">Max Stock</div>
              </div>
              
              <div className="metric-card">
                <div className="metric-value">{(optimization.performance.stockoutProbability * 100).toFixed(1)}%</div>
                <div className="metric-label">Stockout Risk</div>
              </div>
            </div>
          </div>

          {/* Inventory Levels Chart */}
          <div className="card">
            <h3>📊 Inventory Levels Visualization</h3>
            <div style={{ height: '300px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={inventoryLevels}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#667eea" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Current Inventory Status */}
          <div className="card">
            <h3>📋 Current Inventory Status</h3>
            <div className="grid grid-3">
              <div style={{ padding: '16px', background: '#f8f9fa', borderRadius: '8px' }}>
                <h4 style={{ color: '#667eea', marginBottom: '12px' }}>On Hand</h4>
                <p style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: '0' }}>
                  {optimization.currentInventory.onHand} units
                </p>
              </div>
              
              <div style={{ padding: '16px', background: '#f8f9fa', borderRadius: '8px' }}>
                <h4 style={{ color: '#764ba2', marginBottom: '12px' }}>On Order</h4>
                <p style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: '0' }}>
                  {optimization.currentInventory.onOrder} units
                </p>
              </div>
              
              <div style={{ padding: '16px', background: '#f8f9fa', borderRadius: '8px' }}>
                <h4 style={{ color: '#dc3545', marginBottom: '12px' }}>Backorders</h4>
                <p style={{ fontSize: '1.5rem', fontWeight: 'bold', margin: '0' }}>
                  {optimization.currentInventory.backorders} units
                </p>
              </div>
            </div>
          </div>

          {/* Recommendations */}
          <div className="card">
            <h3>💡 Optimization Recommendations</h3>
            {optimization.recommendations.map((rec, index) => (
              <div 
                key={index}
                style={{
                  padding: '16px',
                  margin: '12px 0',
                  borderLeft: `4px solid ${getPriorityColor(rec.priority)}`,
                  background: '#f8f9fa',
                  borderRadius: '0 8px 8px 0'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <div style={{ flex: 1 }}>
                    <h4 style={{ margin: '0 0 8px 0', color: getPriorityColor(rec.priority) }}>
                      {rec.title}
                    </h4>
                    <p style={{ margin: '0 0 8px 0', color: '#666' }}>{rec.description}</p>
                    <p style={{ margin: '0', fontWeight: 'bold', color: '#333' }}>{rec.action}</p>
                  </div>
                  <span 
                    style={{
                      padding: '4px 12px',
                      borderRadius: '12px',
                      fontSize: '0.8rem',
                      fontWeight: 'bold',
                      background: getPriorityColor(rec.priority),
                      color: 'white'
                    }}
                  >
                    {rec.priority}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {viewMode === 'parameters' && (
        <div className="card">
          <h3>⚙️ Optimization Parameters</h3>
          <div className="grid grid-2">
            <div>
              <h4>Demand Parameters</h4>
              <table className="data-table">
                <tbody>
                  <tr>
                    <td><strong>Average Demand</strong></td>
                    <td>{optimization.parameters.avgDemand.toFixed(2)} units/day</td>
                  </tr>
                  <tr>
                    <td><strong>Demand Std Dev</strong></td>
                    <td>{optimization.parameters.demandStdDev.toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td><strong>Lead Time</strong></td>
                    <td>{optimization.parameters.leadTime} days</td>
                  </tr>
                  <tr>
                    <td><strong>Service Level</strong></td>
                    <td>{(optimization.performance.serviceLevel * 100).toFixed(1)}%</td>
                  </tr>
                  <tr>
                    <td><strong>Z-Score</strong></td>
                    <td>{optimization.parameters.zScore}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            
            <div>
              <h4>Cost Parameters</h4>
              <table className="data-table">
                <tbody>
                  <tr>
                    <td><strong>Unit Cost</strong></td>
                    <td>${optimization.costs.unitCost.toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td><strong>Ordering Cost</strong></td>
                    <td>${optimization.parameters.orderingCost.toFixed(2)}</td>
                  </tr>
                  <tr>
                    <td><strong>Holding Cost</strong></td>
                    <td>${optimization.parameters.holdingCost.toFixed(2)}/unit/year</td>
                  </tr>
                  <tr>
                    <td><strong>Turnover Rate</strong></td>
                    <td>{optimization.performance.turnoverRate.toFixed(2)}x/year</td>
                  </tr>
                  <tr>
                    <td><strong>Fill Rate</strong></td>
                    <td>{(optimization.performance.fillRate * 100).toFixed(1)}%</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {viewMode === 'costs' && (
        <>
          <div className="card">
            <h3>💰 Annual Cost Analysis</h3>
            <div className="metrics-grid">
              <div className="metric-card">
                <div className="metric-value" style={{ color: '#667eea' }}>
                  ${optimization.costs.annualOrderingCost.toLocaleString()}
                </div>
                <div className="metric-label">Annual Ordering Cost</div>
              </div>
              
              <div className="metric-card">
                <div className="metric-value" style={{ color: '#764ba2' }}>
                  ${optimization.costs.annualHoldingCost.toLocaleString()}
                </div>
                <div className="metric-label">Annual Holding Cost</div>
              </div>
              
              <div className="metric-card">
                <div className="metric-value" style={{ color: '#28a745' }}>
                  ${optimization.costs.totalAnnualCost.toLocaleString()}
                </div>
                <div className="metric-label">Total Annual Cost</div>
              </div>
            </div>
          </div>

          <div className="card">
            <h3>📊 Cost Breakdown</h3>
            <div style={{ height: '300px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={costBreakdown}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {costBreakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => `$${value.toLocaleString()}`} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default InventoryOptimization;