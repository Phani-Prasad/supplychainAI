import React, { useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';

const OrderOrchestration = ({ orders, echelonData, onOrderCreate, onOrderAllocate }) => {
  const [viewMode, setViewMode] = useState('orders');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showCreateOrder, setShowCreateOrder] = useState(false);
  const [newOrder, setNewOrder] = useState({
    customerId: '',
    priority: 'MEDIUM',
    orderType: 'STANDARD',
    requestedDeliveryDate: '',
    shippingAddress: {
      city: '',
      state: '',
      zipCode: ''
    },
    lineItems: [{ sku: '', quantity: 1, unitPrice: 10 }]
  });

  const getStatusColor = (status) => {
    switch (status) {
      case 'PENDING': return '#ffc107';
      case 'ALLOCATED': return '#28a745';
      case 'PARTIALLY_ALLOCATED': return '#fd7e14';
      case 'SHIPPED': return '#17a2b8';
      case 'DELIVERED': return '#6f42c1';
      default: return '#6c757d';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'HIGH': return '#dc3545';
      case 'MEDIUM': return '#ffc107';
      case 'LOW': return '#28a745';
      default: return '#6c757d';
    }
  };

  const calculateOrderMetrics = () => {
    const totalOrders = orders.length;
    const statusCounts = orders.reduce((acc, order) => {
      acc[order.status] = (acc[order.status] || 0) + 1;
      return acc;
    }, {});
    
    const totalValue = orders.reduce((sum, order) => sum + order.totalValue, 0);
    const avgOrderValue = totalValue / totalOrders;
    
    const priorityCounts = orders.reduce((acc, order) => {
      acc[order.priority] = (acc[order.priority] || 0) + 1;
      return acc;
    }, {});

    return {
      totalOrders,
      statusCounts,
      totalValue,
      avgOrderValue,
      priorityCounts,
      fillRate: ((statusCounts.ALLOCATED || 0) + (statusCounts.PARTIALLY_ALLOCATED || 0)) / totalOrders * 100
    };
  };

  const metrics = calculateOrderMetrics();

  const statusChartData = Object.entries(metrics.statusCounts).map(([status, count]) => ({
    name: status.replace('_', ' '),
    value: count,
    color: getStatusColor(status)
  }));

  const priorityChartData = Object.entries(metrics.priorityCounts).map(([priority, count]) => ({
    name: priority,
    value: count,
    color: getPriorityColor(priority)
  }));

  const handleCreateOrder = () => {
    if (onOrderCreate) {
      onOrderCreate(newOrder);
      setShowCreateOrder(false);
      setNewOrder({
        customerId: '',
        priority: 'MEDIUM',
        orderType: 'STANDARD',
        requestedDeliveryDate: '',
        shippingAddress: { city: '', state: '', zipCode: '' },
        lineItems: [{ sku: '', quantity: 1, unitPrice: 10 }]
      });
    }
  };

  const addLineItem = () => {
    setNewOrder({
      ...newOrder,
      lineItems: [...newOrder.lineItems, { sku: '', quantity: 1, unitPrice: 10 }]
    });
  };

  const updateLineItem = (index, field, value) => {
    const updatedItems = newOrder.lineItems.map((item, i) => 
      i === index ? { ...item, [field]: value } : item
    );
    setNewOrder({ ...newOrder, lineItems: updatedItems });
  };

  const removeLineItem = (index) => {
    if (newOrder.lineItems.length > 1) {
      const updatedItems = newOrder.lineItems.filter((_, i) => i !== index);
      setNewOrder({ ...newOrder, lineItems: updatedItems });
    }
  };

  const exportOrderData = () => {
    const orderReport = {
      timestamp: new Date().toISOString(),
      metrics,
      orders: orders.map(order => ({
        ...order,
        allocationSummary: order.allocations?.map(alloc => ({
          sku: alloc.sku,
          requestedQty: alloc.requestedQty,
          allocatedQty: alloc.allocatedQty,
          fulfillmentType: alloc.fulfillmentType
        }))
      }))
    };
    
    const blob = new Blob([JSON.stringify(orderReport, null, 2)], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `order_orchestration_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <div>
      {/* Header and Controls */}
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h2>📋 Order Orchestration & Management</h2>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button 
              className={`btn ${viewMode === 'orders' ? '' : 'btn-secondary'}`}
              onClick={() => setViewMode('orders')}
              style={{ background: viewMode === 'orders' ? undefined : '#6c757d' }}
            >
              📋 Orders
            </button>
            <button 
              className={`btn ${viewMode === 'analytics' ? '' : 'btn-secondary'}`}
              onClick={() => setViewMode('analytics')}
              style={{ background: viewMode === 'analytics' ? undefined : '#6c757d' }}
            >
              📊 Analytics
            </button>
            <button 
              className="btn"
              onClick={() => setShowCreateOrder(true)}
            >
              ➕ New Order
            </button>
            <button className="btn" onClick={exportOrderData}>
              💾 Export Data
            </button>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="metrics-grid">
          <div className="metric-card">
            <div className="metric-value">{metrics.totalOrders}</div>
            <div className="metric-label">Total Orders</div>
          </div>
          
          <div className="metric-card">
            <div className="metric-value">${metrics.totalValue.toLocaleString()}</div>
            <div className="metric-label">Total Order Value</div>
          </div>
          
          <div className="metric-card">
            <div className="metric-value">${Math.round(metrics.avgOrderValue).toLocaleString()}</div>
            <div className="metric-label">Average Order Value</div>
          </div>
          
          <div className="metric-card">
            <div className="metric-value" style={{ color: metrics.fillRate > 85 ? '#28a745' : '#ffc107' }}>
              {metrics.fillRate.toFixed(1)}%
            </div>
            <div className="metric-label">Fill Rate</div>
          </div>
        </div>
      </div>

      {viewMode === 'orders' && (
        <>
          {/* Orders Table */}
          <div className="card">
            <h3>📋 Order Management</h3>
            <div className="data-preview">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Date</th>
                    <th>Priority</th>
                    <th>Type</th>
                    <th>Items</th>
                    <th>Value</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.orderId}>
                      <td style={{ fontWeight: 'bold' }}>{order.orderId}</td>
                      <td>{order.customerId}</td>
                      <td>{order.orderDate}</td>
                      <td>
                        <span style={{
                          padding: '4px 8px',
                          borderRadius: '12px',
                          fontSize: '0.8rem',
                          fontWeight: 'bold',
                          background: getPriorityColor(order.priority),
                          color: 'white'
                        }}>
                          {order.priority}
                        </span>
                      </td>
                      <td>{order.orderType}</td>
                      <td>{order.totalQuantity}</td>
                      <td>${order.totalValue.toLocaleString()}</td>
                      <td>
                        <span style={{
                          padding: '4px 8px',
                          borderRadius: '12px',
                          fontSize: '0.8rem',
                          fontWeight: 'bold',
                          background: getStatusColor(order.status),
                          color: 'white'
                        }}>
                          {order.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button 
                            className="btn" 
                            style={{ padding: '4px 8px', fontSize: '0.8rem' }}
                            onClick={() => setSelectedOrder(order)}
                          >
                            👁️ View
                          </button>
                          {order.status === 'PENDING' && (
                            <button 
                              className="btn" 
                              style={{ padding: '4px 8px', fontSize: '0.8rem' }}
                              onClick={() => onOrderAllocate(order.orderId)}
                            >
                              🎯 Allocate
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Order Details Modal */}
          {selectedOrder && (
            <div className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h3>📋 Order Details: {selectedOrder.orderId}</h3>
                <button 
                  className="btn" 
                  onClick={() => setSelectedOrder(null)}
                  style={{ background: '#6c757d' }}
                >
                  ✕ Close
                </button>
              </div>
              
              <div className="grid grid-2">
                <div>
                  <h4>Order Information</h4>
                  <table className="data-table">
                    <tbody>
                      <tr>
                        <td><strong>Customer ID</strong></td>
                        <td>{selectedOrder.customerId}</td>
                      </tr>
                      <tr>
                        <td><strong>Order Date</strong></td>
                        <td>{selectedOrder.orderDate}</td>
                      </tr>
                      <tr>
                        <td><strong>Requested Delivery</strong></td>
                        <td>{selectedOrder.requestedDeliveryDate}</td>
                      </tr>
                      <tr>
                        <td><strong>Priority</strong></td>
                        <td>{selectedOrder.priority}</td>
                      </tr>
                      <tr>
                        <td><strong>Type</strong></td>
                        <td>{selectedOrder.orderType}</td>
                      </tr>
                      <tr>
                        <td><strong>Total Value</strong></td>
                        <td>${selectedOrder.totalValue.toLocaleString()}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                
                <div>
                  <h4>Shipping Address</h4>
                  <div style={{ padding: '16px', background: '#f8f9fa', borderRadius: '8px' }}>
                    <p>{selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.state}</p>
                    <p>{selectedOrder.shippingAddress.zipCode}</p>
                  </div>
                </div>
              </div>

              <div style={{ marginTop: '24px' }}>
                <h4>Line Items</h4>
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Line ID</th>
                      <th>SKU</th>
                      <th>Quantity</th>
                      <th>Unit Price</th>
                      <th>Total</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedOrder.lineItems.map((item) => (
                      <tr key={item.lineId}>
                        <td>{item.lineId}</td>
                        <td style={{ fontWeight: 'bold' }}>{item.sku}</td>
                        <td>{item.quantity}</td>
                        <td>${item.unitPrice.toFixed(2)}</td>
                        <td>${item.totalPrice.toFixed(2)}</td>
                        <td>{item.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Allocation Details */}
              {selectedOrder.allocations && selectedOrder.allocations.length > 0 && (
                <div style={{ marginTop: '24px' }}>
                  <h4>🎯 Allocation Details</h4>
                  {selectedOrder.allocations.map((allocation, index) => (
                    <div key={index} style={{ marginBottom: '16px', padding: '16px', background: '#f8f9fa', borderRadius: '8px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                        <h5>SKU: {allocation.sku}</h5>
                        <span style={{
                          padding: '4px 12px',
                          borderRadius: '12px',
                          fontSize: '0.8rem',
                          fontWeight: 'bold',
                          background: allocation.fulfillmentType === 'SPLIT_SHIPMENT' ? '#fff3cd' : '#d4edda',
                          color: allocation.fulfillmentType === 'SPLIT_SHIPMENT' ? '#856404' : '#155724'
                        }}>
                          {allocation.fulfillmentType.replace('_', ' ')}
                        </span>
                      </div>
                      
                      <div className="grid grid-3">
                        <div>
                          <strong>Requested:</strong> {allocation.requestedQty}
                        </div>
                        <div>
                          <strong>Allocated:</strong> {allocation.allocatedQty}
                        </div>
                        <div>
                          <strong>Backordered:</strong> {allocation.backorderedQty}
                        </div>
                      </div>
                      
                      <div style={{ marginTop: '12px' }}>
                        <h6>Allocation Sources:</h6>
                        <table className="data-table" style={{ fontSize: '0.9rem' }}>
                          <thead>
                            <tr>
                              <th>Location</th>
                              <th>Type</th>
                              <th>Quantity</th>
                              <th>Ship Date</th>
                              <th>Delivery Date</th>
                              <th>Cost</th>
                            </tr>
                          </thead>
                          <tbody>
                            {allocation.allocations.map((alloc, allocIndex) => (
                              <tr key={allocIndex}>
                                <td>{alloc.locationId}</td>
                                <td>{alloc.locationType}</td>
                                <td>{alloc.allocatedQty}</td>
                                <td>{alloc.estimatedShipDate}</td>
                                <td>{alloc.estimatedDeliveryDate}</td>
                                <td>${alloc.cost.toFixed(2)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}

      {viewMode === 'analytics' && (
        <>
          {/* Status Distribution */}
          <div className="card">
            <h3>📊 Order Status Distribution</h3>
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
                  <PieChart>
                    <Pie
                      data={priorityChartData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {priorityChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Order Value Analysis */}
          <div className="card">
            <h3>💰 Order Value Analysis</h3>
            <div style={{ height: '300px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={orders.slice(0, 10)}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="orderId" angle={-45} textAnchor="end" height={80} />
                  <YAxis />
                  <Tooltip formatter={(value) => [`$${value.toLocaleString()}`, 'Order Value']} />
                  <Legend />
                  <Bar dataKey="totalValue" fill="#667eea" name="Order Value" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}

      {/* Create Order Modal */}
      {showCreateOrder && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div className="card" style={{ width: '600px', maxHeight: '80vh', overflow: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h3>➕ Create New Order</h3>
              <button 
                className="btn" 
                onClick={() => setShowCreateOrder(false)}
                style={{ background: '#6c757d' }}
              >
                ✕ Cancel
              </button>
            </div>

            <div className="grid grid-2">
              <div className="input-group">
                <label>Customer ID</label>
                <input
                  type="text"
                  value={newOrder.customerId}
                  onChange={(e) => setNewOrder({ ...newOrder, customerId: e.target.value })}
                  placeholder="CUST001"
                />
              </div>
              
              <div className="input-group">
                <label>Requested Delivery Date</label>
                <input
                  type="date"
                  value={newOrder.requestedDeliveryDate}
                  onChange={(e) => setNewOrder({ ...newOrder, requestedDeliveryDate: e.target.value })}
                />
              </div>
              
              <div className="input-group">
                <label>Priority</label>
                <select
                  value={newOrder.priority}
                  onChange={(e) => setNewOrder({ ...newOrder, priority: e.target.value })}
                >
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                </select>
              </div>
              
              <div className="input-group">
                <label>Order Type</label>
                <select
                  value={newOrder.orderType}
                  onChange={(e) => setNewOrder({ ...newOrder, orderType: e.target.value })}
                >
                  <option value="STANDARD">Standard</option>
                  <option value="EXPRESS">Express</option>
                  <option value="BULK">Bulk</option>
                </select>
              </div>
            </div>

            <div style={{ marginTop: '16px' }}>
              <h4>Shipping Address</h4>
              <div className="grid grid-3">
                <div className="input-group">
                  <label>City</label>
                  <input
                    type="text"
                    value={newOrder.shippingAddress.city}
                    onChange={(e) => setNewOrder({
                      ...newOrder,
                      shippingAddress: { ...newOrder.shippingAddress, city: e.target.value }
                    })}
                  />
                </div>
                <div className="input-group">
                  <label>State</label>
                  <select
                    value={newOrder.shippingAddress.state}
                    onChange={(e) => setNewOrder({
                      ...newOrder,
                      shippingAddress: { ...newOrder.shippingAddress, state: e.target.value }
                    })}
                  >
                    <option value="">Select State</option>
                    <option value="NY">NY</option>
                    <option value="CA">CA</option>
                    <option value="IL">IL</option>
                    <option value="TX">TX</option>
                    <option value="AZ">AZ</option>
                  </select>
                </div>
                <div className="input-group">
                  <label>Zip Code</label>
                  <input
                    type="text"
                    value={newOrder.shippingAddress.zipCode}
                    onChange={(e) => setNewOrder({
                      ...newOrder,
                      shippingAddress: { ...newOrder.shippingAddress, zipCode: e.target.value }
                    })}
                  />
                </div>
              </div>
            </div>

            <div style={{ marginTop: '16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                <h4>Line Items</h4>
                <button className="btn" onClick={addLineItem} style={{ padding: '6px 12px', fontSize: '0.9rem' }}>
                  ➕ Add Item
                </button>
              </div>
              
              {newOrder.lineItems.map((item, index) => (
                <div key={index} style={{ display: 'flex', gap: '12px', marginBottom: '12px', alignItems: 'end' }}>
                  <div className="input-group" style={{ flex: 2 }}>
                    <label>SKU</label>
                    <input
                      type="text"
                      value={item.sku}
                      onChange={(e) => updateLineItem(index, 'sku', e.target.value)}
                      placeholder="SKU001"
                    />
                  </div>
                  <div className="input-group" style={{ flex: 1 }}>
                    <label>Quantity</label>
                    <input
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) => updateLineItem(index, 'quantity', parseInt(e.target.value))}
                    />
                  </div>
                  <div className="input-group" style={{ flex: 1 }}>
                    <label>Unit Price</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={item.unitPrice}
                      onChange={(e) => updateLineItem(index, 'unitPrice', parseFloat(e.target.value))}
                    />
                  </div>
                  {newOrder.lineItems.length > 1 && (
                    <button 
                      className="btn" 
                      onClick={() => removeLineItem(index)}
                      style={{ background: '#dc3545', padding: '8px' }}
                    >
                      🗑️
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div style={{ marginTop: '24px', display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button 
                className="btn" 
                onClick={() => setShowCreateOrder(false)}
                style={{ background: '#6c757d' }}
              >
                Cancel
              </button>
              <button 
                className="btn" 
                onClick={handleCreateOrder}
                disabled={!newOrder.customerId || !newOrder.shippingAddress.city}
              >
                Create Order
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderOrchestration;