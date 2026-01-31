import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ScatterChart, Scatter } from 'recharts';

const MultiEchelonView = ({ echelonData, onOptimize }) => {
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [optimizationParams, setOptimizationParams] = useState({
    targetServiceLevel: 0.95,
    maxInventoryInvestment: 1000000,
    prioritizeLocation: 'all'
  });

  const getTypeColor = (type) => {
    switch (type) {
      case 'Supplier': return '#dc3545';
      case 'Distribution Center': return '#fd7e14';
      case 'Regional Warehouse': return '#ffc107';
      case 'Retail Store': return '#28a745';
      default: return '#6c757d';
    }
  };

  const getRiskColor = (utilization) => {
    if (utilization > 0.9) return '#dc3545';
    if (utilization > 0.8) return '#ffc107';
    return '#28a745';
  };

  const calculateNetworkMetrics = () => {
    const totalInventory = echelonData.reduce((sum, loc) => sum + loc.onHand, 0);
    const totalCapacity = echelonData.reduce((sum, loc) => sum + loc.capacity, 0);
    const avgUtilization = echelonData.reduce((sum, loc) => sum + loc.utilization, 0) / echelonData.length;
    const totalBackorders = echelonData.reduce((sum, loc) => sum + loc.backorders, 0);
    
    return {
      totalInventory,
      totalCapacity,
      avgUtilization,
      totalBackorders,
      networkEfficiency: (1 - totalBackorders / totalInventory) * avgUtilization
    };
  };

  const networkMetrics = calculateNetworkMetrics();

  const handleOptimizeNetwork = () => {
    if (onOptimize) {
      onOptimize(optimizationParams);
    }
  };

  const exportNetworkData = () => {
    const networkReport = {
      timestamp: new Date().toISOString(),
      networkMetrics,
      locations: echelonData,
      optimizationParams
    };
    
    const blob = new Blob([JSON.stringify(networkReport, null, 2)], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `multi_echelon_network_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div>
      {/* Network Overview */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h2>🏭 Multi-Echelon Network View</h2>
          <button className="btn" onClick={exportNetworkData}>
            💾 Export Network Data
          </button>
        </div>

        <div className="metrics-grid">
          <div className="metric-card">
            <div className="metric-value">{networkMetrics.totalInventory.toLocaleString()}</div>
            <div className="metric-label">Total Network Inventory</div>
          </div>
          
          <div className="metric-card">
            <div className="metric-value">{networkMetrics.totalCapacity.toLocaleString()}</div>
            <div className="metric-label">Total Network Capacity</div>
          </div>
          
          <div className="metric-card">
            <div className="metric-value" style={{ color: getRiskColor(networkMetrics.avgUtilization) }}>
              {(networkMetrics.avgUtilization * 100).toFixed(1)}%
            </div>
            <div className="metric-label">Average Utilization</div>
          </div>
          
          <div className="metric-card">
            <div className="metric-value" style={{ color: networkMetrics.totalBackorders > 0 ? '#dc3545' : '#28a745' }}>
              {networkMetrics.totalBackorders}
            </div>
            <div className="metric-label">Total Backorders</div>
          </div>
          
          <div className="metric-card">
            <div className="metric-value">{(networkMetrics.networkEfficiency * 100).toFixed(1)}%</div>
            <div className="metric-label">Network Efficiency</div>
          </div>
        </div>
      </div>

      {/* Network Visualization */}
      <div className="card">
        <h3>🗺️ Network Topology</h3>
        <div style={{ 
          height: '400px', 
          background: '#f8f9fa', 
          borderRadius: '8px', 
          position: 'relative',
          overflow: 'hidden'
        }}>
          <svg width="100%" height="100%" viewBox="0 0 800 400">
            {/* Draw connections between echelons */}
            {echelonData.map((location, index) => {
              if (index < echelonData.length - 1) {
                const nextLocation = echelonData[index + 1];
                return (
                  <line
                    key={`connection-${index}`}
                    x1={location.coordinates.x}
                    y1={location.coordinates.y}
                    x2={nextLocation.coordinates.x}
                    y2={nextLocation.coordinates.y}
                    stroke="#ccc"
                    strokeWidth="2"
                    strokeDasharray="5,5"
                  />
                );
              }
              return null;
            })}
            
            {/* Draw location nodes */}
            {echelonData.map((location, index) => (
              <g key={location.location}>
                <circle
                  cx={location.coordinates.x}
                  cy={location.coordinates.y}
                  r="30"
                  fill={getTypeColor(location.type)}
                  stroke="#fff"
                  strokeWidth="3"
                  style={{ cursor: 'pointer' }}
                  onClick={() => setSelectedLocation(location)}
                />
                <text
                  x={location.coordinates.x}
                  y={location.coordinates.y + 5}
                  textAnchor="middle"
                  fill="white"
                  fontSize="12"
                  fontWeight="bold"
                >
                  {location.location.substring(0, 3)}
                </text>
                <text
                  x={location.coordinates.x}
                  y={location.coordinates.y + 50}
                  textAnchor="middle"
                  fill="#333"
                  fontSize="10"
                >
                  {location.type}
                </text>
              </g>
            ))}
          </svg>
        </div>
        
        <div style={{ marginTop: '16px', display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '16px', height: '16px', background: '#dc3545', borderRadius: '50%' }}></div>
            <span>Supplier</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '16px', height: '16px', background: '#fd7e14', borderRadius: '50%' }}></div>
            <span>Distribution Center</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '16px', height: '16px', background: '#ffc107', borderRadius: '50%' }}></div>
            <span>Regional Warehouse</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '16px', height: '16px', background: '#28a745', borderRadius: '50%' }}></div>
            <span>Retail Store</span>
          </div>
        </div>
      </div>

      {/* Location Details */}
      {selectedLocation && (
        <div className="card">
          <h3>📍 Location Details: {selectedLocation.location}</h3>
          <div className="grid grid-2">
            <div>
              <h4>Inventory Information</h4>
              <table className="data-table">
                <tbody>
                  <tr>
                    <td><strong>Type</strong></td>
                    <td>{selectedLocation.type}</td>
                  </tr>
                  <tr>
                    <td><strong>On Hand</strong></td>
                    <td>{selectedLocation.onHand} units</td>
                  </tr>
                  <tr>
                    <td><strong>On Order</strong></td>
                    <td>{selectedLocation.onOrder} units</td>
                  </tr>
                  <tr>
                    <td><strong>Safety Stock</strong></td>
                    <td>{selectedLocation.safetyStock} units</td>
                  </tr>
                  <tr>
                    <td><strong>Reorder Point</strong></td>
                    <td>{selectedLocation.reorderPoint} units</td>
                  </tr>
                  <tr>
                    <td><strong>Max Stock</strong></td>
                    <td>{selectedLocation.maxStock} units</td>
                  </tr>
                </tbody>
              </table>
            </div>
            
            <div>
              <h4>Performance Metrics</h4>
              <table className="data-table">
                <tbody>
                  <tr>
                    <td><strong>Average Demand</strong></td>
                    <td>{selectedLocation.avgDemand} units/day</td>
                  </tr>
                  <tr>
                    <td><strong>Lead Time</strong></td>
                    <td>{selectedLocation.leadTime} days</td>
                  </tr>
                  <tr>
                    <td><strong>Capacity</strong></td>
                    <td>{selectedLocation.capacity} units</td>
                  </tr>
                  <tr>
                    <td><strong>Utilization</strong></td>
                    <td style={{ color: getRiskColor(selectedLocation.utilization) }}>
                      {(selectedLocation.utilization * 100).toFixed(1)}%
                    </td>
                  </tr>
                  <tr>
                    <td><strong>Backorders</strong></td>
                    <td style={{ color: selectedLocation.backorders > 0 ? '#dc3545' : '#28a745' }}>
                      {selectedLocation.backorders} units
                    </td>
                  </tr>
                  <tr>
                    <td><strong>SKU Count</strong></td>
                    <td>{selectedLocation.skuCount}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Network Performance Chart */}
      <div className="card">
        <h3>📊 Network Performance Analysis</h3>
        <div style={{ height: '300px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={echelonData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="location" angle={-45} textAnchor="end" height={80} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="onHand" fill="#667eea" name="On Hand" />
              <Bar dataKey="safetyStock" fill="#28a745" name="Safety Stock" />
              <Bar dataKey="reorderPoint" fill="#ffc107" name="Reorder Point" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Optimization Controls */}
      <div className="card">
        <h3>⚙️ Network Optimization</h3>
        <div className="grid grid-3">
          <div className="input-group">
            <label>Target Service Level</label>
            <select 
              value={optimizationParams.targetServiceLevel}
              onChange={(e) => setOptimizationParams({
                ...optimizationParams,
                targetServiceLevel: parseFloat(e.target.value)
              })}
            >
              <option value={0.90}>90%</option>
              <option value={0.95}>95%</option>
              <option value={0.97}>97%</option>
              <option value={0.99}>99%</option>
            </select>
          </div>
          
          <div className="input-group">
            <label>Max Inventory Investment ($)</label>
            <input
              type="number"
              value={optimizationParams.maxInventoryInvestment}
              onChange={(e) => setOptimizationParams({
                ...optimizationParams,
                maxInventoryInvestment: parseInt(e.target.value)
              })}
            />
          </div>
          
          <div className="input-group">
            <label>Priority Location</label>
            <select 
              value={optimizationParams.prioritizeLocation}
              onChange={(e) => setOptimizationParams({
                ...optimizationParams,
                prioritizeLocation: e.target.value
              })}
            >
              <option value="all">All Locations</option>
              {echelonData.map(loc => (
                <option key={loc.location} value={loc.location}>{loc.location}</option>
              ))}
            </select>
          </div>
        </div>
        
        <button 
          className="btn" 
          onClick={handleOptimizeNetwork}
          style={{ marginTop: '16px', width: '100%' }}
        >
          🚀 Optimize Network
        </button>
      </div>

      {/* Network Summary Table */}
      <div className="card">
        <h3>📋 Network Summary</h3>
        <div className="data-preview">
          <table className="data-table">
            <thead>
              <tr>
                <th>Location</th>
                <th>Type</th>
                <th>On Hand</th>
                <th>Safety Stock</th>
                <th>Utilization</th>
                <th>Backorders</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {echelonData.map((location) => (
                <tr key={location.location}>
                  <td style={{ fontWeight: 'bold' }}>{location.location}</td>
                  <td>
                    <span style={{ 
                      padding: '4px 8px', 
                      borderRadius: '12px', 
                      fontSize: '0.8rem',
                      background: getTypeColor(location.type),
                      color: 'white'
                    }}>
                      {location.type}
                    </span>
                  </td>
                  <td>{location.onHand}</td>
                  <td>{location.safetyStock}</td>
                  <td style={{ color: getRiskColor(location.utilization) }}>
                    {(location.utilization * 100).toFixed(1)}%
                  </td>
                  <td style={{ color: location.backorders > 0 ? '#dc3545' : '#28a745' }}>
                    {location.backorders}
                  </td>
                  <td>
                    <span style={{
                      padding: '4px 8px',
                      borderRadius: '12px',
                      fontSize: '0.8rem',
                      fontWeight: 'bold',
                      background: location.onHand <= location.reorderPoint ? '#f8d7da' : '#d4edda',
                      color: location.onHand <= location.reorderPoint ? '#721c24' : '#155724'
                    }}>
                      {location.onHand <= location.reorderPoint ? 'Reorder' : 'Normal'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default MultiEchelonView;