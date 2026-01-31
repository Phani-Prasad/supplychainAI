import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell, Area, AreaChart } from 'recharts';

const FulfillmentDashboard = ({ fulfillmentData, orders, onShipmentUpdate, onGenerateSampleData }) => {
  const [viewMode, setViewMode] = useState('overview');
  const [selectedShipment, setSelectedShipment] = useState(null);
  const [filterStatus, setFilterStatus] = useState('ALL');

  if (!fulfillmentData) return null;

  // Check if we have meaningful data
  const hasData = fulfillmentData.shipments && fulfillmentData.shipments.length > 0;

  const getStatusColor = (status) => {
    switch (status) {
      case 'CREATED': return '#6c757d';
      case 'PICKED': return '#ffc107';
      case 'PACKED': return '#fd7e14';
      case 'SHIPPED': return '#17a2b8';
      case 'IN_TRANSIT': return '#007bff';
      case 'DELIVERED': return '#28a745';
      default: return '#6c757d';
    }
  };

  const getPerformanceColor = (value, threshold) => {
    if (value >= threshold) return '#28a745';
    if (value >= threshold * 0.8) return '#ffc107';
    return '#dc3545';
  };

  const filteredShipments = filterStatus === 'ALL' 
    ? fulfillmentData.shipments 
    : fulfillmentData.shipments.filter(s => s.status === filterStatus);

  const shipmentStatusData = fulfillmentData.shipments.reduce((acc, shipment) => {
    acc[shipment.status] = (acc[shipment.status] || 0) + 1;
    return acc;
  }, {});

  const statusChartData = Object.entries(shipmentStatusData).map(([status, count]) => ({
    name: status.replace('_', ' '),
    value: count,
    color: getStatusColor(status)
  }));

  const carrierData = fulfillmentData.shipments.reduce((acc, shipment) => {
    acc[shipment.carrier] = (acc[shipment.carrier] || 0) + 1;
    return acc;
  }, {});

  const carrierChartData = Object.entries(carrierData).map(([carrier, count]) => ({
    name: carrier,
    shipments: count,
    cost: fulfillmentData.shipments
      .filter(s => s.carrier === carrier)
      .reduce((sum, s) => sum + s.totalCost, 0)
  }));

  const dailyShipments = fulfillmentData.shipments.reduce((acc, shipment) => {
    const date = shipment.estimatedShipDate;
    if (!acc[date]) {
      acc[date] = { date, shipments: 0, totalCost: 0, totalItems: 0 };
    }
    acc[date].shipments += 1;
    acc[date].totalCost += shipment.totalCost;
    acc[date].totalItems += shipment.totalItems;
    return acc;
  }, {});

  const dailyTrendData = Object.values(dailyShipments).sort((a, b) => new Date(a.date) - new Date(b.date));

  const exportFulfillmentReport = () => {
    const report = {
      timestamp: new Date().toISOString(),
      summary: fulfillmentData.metrics,
      performance: fulfillmentData.performanceIndicators,
      recommendations: fulfillmentData.recommendations,
      shipments: fulfillmentData.shipments,
      dailyTrends: dailyTrendData
    };
    
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fulfillment_report_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div>
      {/* Header and Controls */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h2>🚚 Fulfillment Dashboard</h2>
          <div style={{ display: 'flex', gap: '12px' }}>
            {hasData && (
              <>
                <button 
                  className={`btn ${viewMode === 'overview' ? '' : 'btn-secondary'}`}
                  onClick={() => setViewMode('overview')}
                  style={{ background: viewMode === 'overview' ? undefined : '#6c757d' }}
                >
                  📊 Overview
                </button>
                <button 
                  className={`btn ${viewMode === 'shipments' ? '' : 'btn-secondary'}`}
                  onClick={() => setViewMode('shipments')}
                  style={{ background: viewMode === 'shipments' ? undefined : '#6c757d' }}
                >
                  📦 Shipments
                </button>
                <button 
                  className={`btn ${viewMode === 'performance' ? '' : 'btn-secondary'}`}
                  onClick={() => setViewMode('performance')}
                  style={{ background: viewMode === 'performance' ? undefined : '#6c757d' }}
                >
                  📈 Performance
                </button>
                <button className="btn" onClick={exportFulfillmentReport}>
                  💾 Export Report
                </button>
              </>
            )}
            {!hasData && onGenerateSampleData && (
              <button className="btn" onClick={onGenerateSampleData}>
                🎲 Generate Sample Data
              </button>
            )}
          </div>
        </div>

        {!hasData && (
          <div style={{ 
            textAlign: 'center', 
            padding: '40px', 
            background: '#f8f9fa', 
            borderRadius: '8px',
            border: '2px dashed #dee2e6'
          }}>
            <h3 style={{ color: '#6c757d', marginBottom: '16px' }}>No Fulfillment Data Available</h3>
            <p style={{ color: '#6c757d', marginBottom: '24px' }}>
              To see fulfillment data, please first:
              <br />
              1. Upload data and run forecasting
              <br />
              2. Go to Order Orchestration and create/allocate orders
              <br />
              3. Or click the button above to generate sample data
            </p>
            {onGenerateSampleData && (
              <button className="btn" onClick={onGenerateSampleData}>
                🚀 Generate Sample Fulfillment Data
              </button>
            )}
          </div>
        )}

        {hasData && (
          <div>
            {/* Key Performance Indicators */}
            <div className="metrics-grid">
          <div className="metric-card">
            <div className="metric-value" style={{ color: getPerformanceColor(fulfillmentData.performanceIndicators.fillRate, 90) }}>
              {fulfillmentData.performanceIndicators.fillRate.toFixed(1)}%
            </div>
            <div className="metric-label">Fill Rate</div>
          </div>
          
          <div className="metric-card">
            <div className="metric-value" style={{ color: getPerformanceColor(fulfillmentData.performanceIndicators.perfectOrderRate, 85) }}>
              {fulfillmentData.performanceIndicators.perfectOrderRate.toFixed(1)}%
            </div>
            <div className="metric-label">Perfect Order Rate</div>
          </div>
          
          <div className="metric-card">
            <div className="metric-value" style={{ color: getPerformanceColor(fulfillmentData.metrics.onTimeDelivery, 90) }}>
              {fulfillmentData.metrics.onTimeDelivery.toFixed(1)}%
            </div>
            <div className="metric-label">On-Time Delivery</div>
          </div>
          
          <div className="metric-card">
            <div className="metric-value">{fulfillmentData.metrics.avgFulfillmentTime.toFixed(1)}</div>
            <div className="metric-label">Avg Fulfillment Days</div>
          </div>
          
          <div className="metric-card">
            <div className="metric-value">${fulfillmentData.performanceIndicators.avgCostPerOrder.toFixed(2)}</div>
            <div className="metric-label">Avg Cost per Order</div>
          </div>
          
          <div className="metric-card">
            <div className="metric-value" style={{ color: fulfillmentData.performanceIndicators.splitShipmentRate > 30 ? '#dc3545' : '#28a745' }}>
              {fulfillmentData.performanceIndicators.splitShipmentRate.toFixed(1)}%
            </div>
            <div className="metric-label">Split Shipment Rate</div>
          </div>
        </div>
          </div>
        )}
      </div>

      {hasData && viewMode === 'overview' && (
        <>
          {/* Shipment Status Distribution */}
          <div className="card">
            <h3>📊 Shipment Status Overview</h3>
            <div className="grid grid-2">
              <div style={{ height: '300px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusChartData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {statusChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              
              <div style={{ height: '300px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={carrierChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="shipments" fill="#667eea" name="Shipments" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Daily Fulfillment Trends */}
          <div className="card">
            <h3>📈 Daily Fulfillment Trends</h3>
            <div style={{ height: '300px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dailyTrendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Area type="monotone" dataKey="shipments" stackId="1" stroke="#667eea" fill="#667eea" name="Shipments" />
                  <Area type="monotone" dataKey="totalItems" stackId="2" stroke="#28a745" fill="#28a745" name="Total Items" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Recommendations */}
          {fulfillmentData.recommendations.length > 0 && (
            <div className="card">
              <h3>💡 Fulfillment Recommendations</h3>
              {fulfillmentData.recommendations.map((rec, index) => (
                <div 
                  key={index}
                  style={{
                    padding: '16px',
                    margin: '12px 0',
                    borderLeft: `4px solid ${rec.priority === 'HIGH' ? '#dc3545' : rec.priority === 'MEDIUM' ? '#ffc107' : '#28a745'}`,
                    background: '#f8f9fa',
                    borderRadius: '0 8px 8px 0'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ flex: 1 }}>
                      <h4 style={{ margin: '0 0 8px 0', color: rec.priority === 'HIGH' ? '#dc3545' : rec.priority === 'MEDIUM' ? '#ffc107' : '#28a745' }}>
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
                        background: rec.priority === 'HIGH' ? '#dc3545' : rec.priority === 'MEDIUM' ? '#ffc107' : '#28a745',
                        color: 'white'
                      }}
                    >
                      {rec.priority}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {hasData && viewMode === 'shipments' && (
        <>
          {/* Shipment Filters */}
          <div className="card">
            <h3>🔍 Shipment Filters</h3>
            <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
              <label>Filter by Status:</label>
              <select 
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                style={{ padding: '8px 12px', borderRadius: '4px', border: '1px solid #ccc' }}
              >
                <option value="ALL">All Statuses</option>
                <option value="CREATED">Created</option>
                <option value="PICKED">Picked</option>
                <option value="PACKED">Packed</option>
                <option value="SHIPPED">Shipped</option>
                <option value="IN_TRANSIT">In Transit</option>
                <option value="DELIVERED">Delivered</option>
              </select>
              <span style={{ color: '#666', fontSize: '0.9rem' }}>
                Showing {filteredShipments.length} of {fulfillmentData.shipments.length} shipments
              </span>
            </div>
          </div>

          {/* Shipments Table */}
          <div className="card">
            <h3>📦 Shipment Management</h3>
            <div className="data-preview">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Shipment ID</th>
                    <th>Order ID</th>
                    <th>Origin</th>
                    <th>Destination</th>
                    <th>Items</th>
                    <th>Carrier</th>
                    <th>Ship Date</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredShipments.map((shipment) => (
                    <tr key={shipment.shipmentId}>
                      <td style={{ fontWeight: 'bold' }}>{shipment.shipmentId}</td>
                      <td>{shipment.orderId}</td>
                      <td>{shipment.originLocation}</td>
                      <td>{shipment.destinationAddress.city}, {shipment.destinationAddress.state}</td>
                      <td>{shipment.totalItems}</td>
                      <td>{shipment.carrier}</td>
                      <td>{shipment.estimatedShipDate}</td>
                      <td>
                        <span style={{
                          padding: '4px 8px',
                          borderRadius: '12px',
                          fontSize: '0.8rem',
                          fontWeight: 'bold',
                          background: getStatusColor(shipment.status),
                          color: 'white'
                        }}>
                          {shipment.status.replace('_', ' ')}
                        </span>
                        {shipment.isSplitShipment && (
                          <span style={{
                            marginLeft: '8px',
                            padding: '2px 6px',
                            borderRadius: '8px',
                            fontSize: '0.7rem',
                            background: '#fff3cd',
                            color: '#856404'
                          }}>
                            SPLIT
                          </span>
                        )}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button 
                            className="btn" 
                            style={{ padding: '4px 8px', fontSize: '0.8rem' }}
                            onClick={() => setSelectedShipment(shipment)}
                          >
                            👁️ View
                          </button>
                          <select
                            value={shipment.status}
                            onChange={(e) => onShipmentUpdate(shipment.shipmentId, e.target.value)}
                            style={{ padding: '4px', fontSize: '0.8rem', borderRadius: '4px' }}
                          >
                            <option value="CREATED">Created</option>
                            <option value="PICKED">Picked</option>
                            <option value="PACKED">Packed</option>
                            <option value="SHIPPED">Shipped</option>
                            <option value="IN_TRANSIT">In Transit</option>
                            <option value="DELIVERED">Delivered</option>
                          </select>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Shipment Details Modal */}
          {selectedShipment && (
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h3>📦 Shipment Details: {selectedShipment.shipmentId}</h3>
                <button 
                  className="btn" 
                  onClick={() => setSelectedShipment(null)}
                  style={{ background: '#6c757d' }}
                >
                  ✕ Close
                </button>
              </div>
              
              <div className="grid grid-2">
                <div>
                  <h4>Shipment Information</h4>
                  <table className="data-table">
                    <tbody>
                      <tr>
                        <td><strong>Order ID</strong></td>
                        <td>{selectedShipment.orderId}</td>
                      </tr>
                      <tr>
                        <td><strong>Customer ID</strong></td>
                        <td>{selectedShipment.customerId}</td>
                      </tr>
                      <tr>
                        <td><strong>Origin Location</strong></td>
                        <td>{selectedShipment.originLocation} ({selectedShipment.originType})</td>
                      </tr>
                      <tr>
                        <td><strong>Created Date</strong></td>
                        <td>{selectedShipment.createdDate}</td>
                      </tr>
                      <tr>
                        <td><strong>Ship Date</strong></td>
                        <td>{selectedShipment.estimatedShipDate}</td>
                      </tr>
                      <tr>
                        <td><strong>Delivery Date</strong></td>
                        <td>{selectedShipment.estimatedDeliveryDate}</td>
                      </tr>
                      <tr>
                        <td><strong>Carrier</strong></td>
                        <td>{selectedShipment.carrier}</td>
                      </tr>
                      <tr>
                        <td><strong>Tracking Number</strong></td>
                        <td style={{ fontFamily: 'monospace' }}>{selectedShipment.trackingNumber}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                
                <div>
                  <h4>Destination Address</h4>
                  <div style={{ padding: '16px', background: '#f8f9fa', borderRadius: '8px', marginBottom: '16px' }}>
                    <p>{selectedShipment.destinationAddress.city}, {selectedShipment.destinationAddress.state}</p>
                    <p>{selectedShipment.destinationAddress.zipCode}</p>
                  </div>
                  
                  <h4>Shipment Summary</h4>
                  <div style={{ padding: '16px', background: '#f8f9fa', borderRadius: '8px' }}>
                    <p><strong>Total Items:</strong> {selectedShipment.totalItems}</p>
                    <p><strong>Total Cost:</strong> ${selectedShipment.totalCost.toFixed(2)}</p>
                    <p><strong>Priority:</strong> {selectedShipment.priority}</p>
                    {selectedShipment.isSplitShipment && (
                      <p style={{ color: '#856404' }}><strong>⚠️ Split Shipment</strong></p>
                    )}
                  </div>
                </div>
              </div>

              <div style={{ marginTop: '24px' }}>
                <h4>Shipment Items</h4>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Line ID</th>
                      <th>SKU</th>
                      <th>Quantity</th>
                      <th>Cost</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedShipment.items.map((item, index) => (
                      <tr key={index}>
                        <td>{item.lineId}</td>
                        <td style={{ fontWeight: 'bold' }}>{item.sku}</td>
                        <td>{item.quantity}</td>
                        <td>${item.cost.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {hasData && viewMode === 'performance' && (
        <>
          {/* Performance Metrics */}
          <div className="card">
            <h3>📈 Detailed Performance Metrics</h3>
            <div className="grid grid-2">
              <div>
                <h4>Fulfillment Metrics</h4>
                <table className="data-table">
                  <tbody>
                    <tr>
                      <td><strong>Total Orders</strong></td>
                      <td>{fulfillmentData.metrics.totalOrders}</td>
                    </tr>
                    <tr>
                      <td><strong>Fully Allocated</strong></td>
                      <td>{fulfillmentData.metrics.fullyAllocated}</td>
                    </tr>
                    <tr>
                      <td><strong>Partially Allocated</strong></td>
                      <td>{fulfillmentData.metrics.partiallyAllocated}</td>
                    </tr>
                    <tr>
                      <td><strong>Backordered</strong></td>
                      <td>{fulfillmentData.metrics.backordered}</td>
                    </tr>
                    <tr>
                      <td><strong>Split Shipments</strong></td>
                      <td>{fulfillmentData.metrics.splitShipments}</td>
                    </tr>
                    <tr>
                      <td><strong>Avg Fulfillment Time</strong></td>
                      <td>{fulfillmentData.metrics.avgFulfillmentTime.toFixed(1)} days</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              
              <div>
                <h4>Performance Indicators</h4>
                <table className="data-table">
                  <tbody>
                    <tr>
                      <td><strong>Fill Rate</strong></td>
                      <td style={{ color: getPerformanceColor(fulfillmentData.performanceIndicators.fillRate, 90) }}>
                        {fulfillmentData.performanceIndicators.fillRate.toFixed(1)}%
                      </td>
                    </tr>
                    <tr>
                      <td><strong>Perfect Order Rate</strong></td>
                      <td style={{ color: getPerformanceColor(fulfillmentData.performanceIndicators.perfectOrderRate, 85) }}>
                        {fulfillmentData.performanceIndicators.perfectOrderRate.toFixed(1)}%
                      </td>
                    </tr>
                    <tr>
                      <td><strong>Split Shipment Rate</strong></td>
                      <td style={{ color: fulfillmentData.performanceIndicators.splitShipmentRate > 30 ? '#dc3545' : '#28a745' }}>
                        {fulfillmentData.performanceIndicators.splitShipmentRate.toFixed(1)}%
                      </td>
                    </tr>
                    <tr>
                      <td><strong>Backorder Rate</strong></td>
                      <td style={{ color: fulfillmentData.performanceIndicators.backorderRate > 15 ? '#dc3545' : '#28a745' }}>
                        {fulfillmentData.performanceIndicators.backorderRate.toFixed(1)}%
                      </td>
                    </tr>
                    <tr>
                      <td><strong>Avg Cost per Order</strong></td>
                      <td>${fulfillmentData.performanceIndicators.avgCostPerOrder.toFixed(2)}</td>
                    </tr>
                    <tr>
                      <td><strong>Fulfillment Efficiency</strong></td>
                      <td style={{ color: getPerformanceColor(fulfillmentData.performanceIndicators.fulfillmentEfficiency, 80) }}>
                        {fulfillmentData.performanceIndicators.fulfillmentEfficiency.toFixed(1)}%
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Cost Analysis */}
          <div className="card">
            <h3>💰 Carrier Cost Analysis</h3>
            <div style={{ height: '300px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={carrierChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" angle={-45} textAnchor="end" height={80} />
                  <YAxis />
                  <Tooltip formatter={(value, name) => name === 'cost' ? [`$${value.toFixed(2)}`, 'Total Cost'] : [value, 'Shipments']} />
                  <Legend />
                  <Bar dataKey="shipments" fill="#667eea" name="Shipments" />
                  <Bar dataKey="cost" fill="#28a745" name="Total Cost ($)" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default FulfillmentDashboard;