export class OrderOrchestrator {
  constructor() {
    this.allocationRules = {
      priority: ['A', 'B', 'C'], // ABC classification priority
      fulfillmentStrategy: 'MINIMIZE_COST', // MINIMIZE_COST, MINIMIZE_TIME, BALANCED
      splitThreshold: 0.7 // Split if single location can't fulfill 70%
    };
  }

  // Generate sample orders for demonstration
  async generateSampleOrders(historicalData, echelonData) {
    const skus = [...new Set(historicalData.map(d => d.sku))];
    const customers = ['CUST001', 'CUST002', 'CUST003', 'CUST004', 'CUST005'];
    const priorities = ['HIGH', 'MEDIUM', 'LOW'];
    const orderTypes = ['STANDARD', 'EXPRESS', 'BULK'];
    
    const orders = [];
    
    for (let i = 0; i < 25; i++) {
      const orderDate = new Date();
      orderDate.setDate(orderDate.getDate() - Math.floor(Math.random() * 30));
      
      const lineItems = [];
      const numItems = Math.floor(Math.random() * 4) + 1;
      
      for (let j = 0; j < numItems; j++) {
        const sku = skus[Math.floor(Math.random() * skus.length)];
        const quantity = Math.floor(Math.random() * 50) + 1;
        const unitPrice = 10 + Math.random() * 90;
        
        lineItems.push({
          lineId: `LINE${i}-${j}`,
          sku,
          quantity,
          unitPrice,
          totalPrice: quantity * unitPrice,
          status: 'PENDING'
        });
      }
      
      const totalValue = lineItems.reduce((sum, item) => sum + item.totalPrice, 0);
      const priority = totalValue > 1000 ? 'HIGH' : totalValue > 500 ? 'MEDIUM' : 'LOW';
      const orderType = priority === 'HIGH' ? 'EXPRESS' : 
                       totalValue > 2000 ? 'BULK' : 'STANDARD';
      
      orders.push({
        orderId: `ORD${String(i + 1).padStart(4, '0')}`,
        customerId: customers[Math.floor(Math.random() * customers.length)],
        orderDate: orderDate.toISOString().split('T')[0],
        requestedDeliveryDate: new Date(orderDate.getTime() + (Math.random() * 14 + 1) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        priority,
        orderType,
        status: this.getRandomOrderStatus(),
        lineItems,
        totalValue,
        totalQuantity: lineItems.reduce((sum, item) => sum + item.quantity, 0),
        shippingAddress: {
          city: ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix'][Math.floor(Math.random() * 5)],
          state: ['NY', 'CA', 'IL', 'TX', 'AZ'][Math.floor(Math.random() * 5)],
          zipCode: String(Math.floor(Math.random() * 90000) + 10000)
        },
        allocations: [],
        shipments: []
      });
    }
    
    return orders.sort((a, b) => new Date(b.orderDate) - new Date(a.orderDate));
  }

  getRandomOrderStatus() {
    const statuses = ['PENDING', 'ALLOCATED', 'PARTIALLY_ALLOCATED', 'SHIPPED', 'DELIVERED'];
    const weights = [0.3, 0.2, 0.15, 0.25, 0.1];
    
    const random = Math.random();
    let cumulative = 0;
    
    for (let i = 0; i < statuses.length; i++) {
      cumulative += weights[i];
      if (random <= cumulative) {
        return statuses[i];
      }
    }
    
    return 'PENDING';
  }

  // Dynamic allocation algorithm
  allocateOrder(orderId, orders, echelonData) {
    const order = orders.find(o => o.orderId === orderId);
    if (!order) return orders;

    const allocations = [];
    
    for (const lineItem of order.lineItems) {
      const allocation = this.allocateLineItem(lineItem, echelonData, order);
      allocations.push(allocation);
    }
    
    // Update order with allocations
    const updatedOrder = {
      ...order,
      allocations,
      status: this.determineOrderStatus(allocations),
      allocatedDate: new Date().toISOString().split('T')[0]
    };
    
    return orders.map(o => o.orderId === orderId ? updatedOrder : o);
  }

  allocateLineItem(lineItem, echelonData, order) {
    // Find available inventory across locations
    const availableLocations = echelonData
      .filter(loc => loc.onHand > 0)
      .map(loc => ({
        ...loc,
        availableQty: Math.floor(loc.onHand * 0.8), // Reserve 20% for safety
        distance: this.calculateDistance(loc, order.shippingAddress),
        cost: this.calculateFulfillmentCost(loc, order.shippingAddress, lineItem.quantity)
      }))
      .sort((a, b) => {
        if (this.allocationRules.fulfillmentStrategy === 'MINIMIZE_COST') {
          return a.cost - b.cost;
        } else if (this.allocationRules.fulfillmentStrategy === 'MINIMIZE_TIME') {
          return a.distance - b.distance;
        } else {
          return (a.cost * 0.6 + a.distance * 0.4) - (b.cost * 0.6 + b.distance * 0.4);
        }
      });

    const allocations = [];
    let remainingQty = lineItem.quantity;
    
    // Try single location fulfillment first
    const primaryLocation = availableLocations[0];
    if (primaryLocation && primaryLocation.availableQty >= remainingQty * this.allocationRules.splitThreshold) {
      if (primaryLocation.availableQty >= remainingQty) {
        // Single location can fulfill entire quantity
        allocations.push({
          allocationId: `ALLOC${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          lineId: lineItem.lineId,
          sku: lineItem.sku,
          locationId: primaryLocation.location,
          locationType: primaryLocation.type,
          allocatedQty: remainingQty,
          availableQty: primaryLocation.availableQty,
          estimatedShipDate: this.calculateShipDate(primaryLocation, order.orderType),
          estimatedDeliveryDate: this.calculateDeliveryDate(primaryLocation, order.shippingAddress, order.orderType),
          cost: this.calculateFulfillmentCost(primaryLocation, order.shippingAddress, remainingQty),
          status: 'ALLOCATED'
        });
        remainingQty = 0;
      }
    }
    
    // Split shipment if needed
    if (remainingQty > 0) {
      for (const location of availableLocations) {
        if (remainingQty <= 0) break;
        
        const allocateQty = Math.min(remainingQty, location.availableQty);
        if (allocateQty > 0) {
          allocations.push({
            allocationId: `ALLOC${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
            lineId: lineItem.lineId,
            sku: lineItem.sku,
            locationId: location.location,
            locationType: location.type,
            allocatedQty: allocateQty,
            availableQty: location.availableQty,
            estimatedShipDate: this.calculateShipDate(location, order.orderType),
            estimatedDeliveryDate: this.calculateDeliveryDate(location, order.shippingAddress, order.orderType),
            cost: this.calculateFulfillmentCost(location, order.shippingAddress, allocateQty),
            status: 'ALLOCATED',
            isSplit: allocations.length > 0
          });
          remainingQty -= allocateQty;
        }
      }
    }
    
    // Handle backorder if still remaining
    if (remainingQty > 0) {
      allocations.push({
        allocationId: `BACKORDER${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        lineId: lineItem.lineId,
        sku: lineItem.sku,
        locationId: 'BACKORDER',
        locationType: 'BACKORDER',
        allocatedQty: remainingQty,
        availableQty: 0,
        estimatedShipDate: this.calculateBackorderShipDate(),
        estimatedDeliveryDate: this.calculateBackorderDeliveryDate(order.shippingAddress),
        cost: 0,
        status: 'BACKORDERED'
      });
    }
    
    return {
      lineId: lineItem.lineId,
      sku: lineItem.sku,
      requestedQty: lineItem.quantity,
      allocatedQty: lineItem.quantity - remainingQty,
      backorderedQty: remainingQty,
      allocations,
      fulfillmentType: allocations.length > 1 ? 'SPLIT_SHIPMENT' : 'SINGLE_SHIPMENT'
    };
  }

  calculateDistance(location, shippingAddress) {
    // Simplified distance calculation (in reality, use geolocation APIs)
    const locationDistances = {
      'NYC': { 'NY': 0, 'CA': 2800, 'IL': 800, 'TX': 1400, 'AZ': 2400 },
      'LA': { 'NY': 2800, 'CA': 0, 'IL': 2000, 'TX': 1400, 'AZ': 400 },
      'CHI': { 'NY': 800, 'CA': 2000, 'IL': 0, 'TX': 1000, 'AZ': 1700 }
    };
    
    const locKey = location.location.substring(0, 3).toUpperCase();
    return locationDistances[locKey]?.[shippingAddress.state] || 1000;
  }

  calculateFulfillmentCost(location, shippingAddress, quantity) {
    const distance = this.calculateDistance(location, shippingAddress);
    const baseCost = 5; // Base handling cost
    const distanceCost = distance * 0.001; // $0.001 per mile
    const quantityCost = quantity * 0.5; // $0.50 per unit
    const locationMultiplier = location.type === 'Retail Store' ? 1.2 : 
                              location.type === 'Regional Warehouse' ? 1.0 : 
                              location.type === 'Distribution Center' ? 0.9 : 0.8;
    
    return Math.round((baseCost + distanceCost + quantityCost) * locationMultiplier * 100) / 100;
  }

  calculateShipDate(location, orderType) {
    const today = new Date();
    let daysToShip = location.type === 'Retail Store' ? 1 : 
                     location.type === 'Regional Warehouse' ? 2 : 
                     location.type === 'Distribution Center' ? 3 : 5;
    
    if (orderType === 'EXPRESS') daysToShip = Math.max(1, daysToShip - 1);
    if (orderType === 'BULK') daysToShip += 2;
    
    const shipDate = new Date(today.getTime() + daysToShip * 24 * 60 * 60 * 1000);
    return shipDate.toISOString().split('T')[0];
  }

  calculateDeliveryDate(location, shippingAddress, orderType) {
    const shipDate = new Date(this.calculateShipDate(location, orderType));
    const distance = this.calculateDistance(location, shippingAddress);
    
    let transitDays = Math.ceil(distance / 500); // 500 miles per day average
    if (orderType === 'EXPRESS') transitDays = Math.max(1, Math.ceil(transitDays / 2));
    
    const deliveryDate = new Date(shipDate.getTime() + transitDays * 24 * 60 * 60 * 1000);
    return deliveryDate.toISOString().split('T')[0];
  }

  calculateBackorderShipDate() {
    const today = new Date();
    const backorderDays = 7 + Math.floor(Math.random() * 14); // 7-21 days
    const shipDate = new Date(today.getTime() + backorderDays * 24 * 60 * 60 * 1000);
    return shipDate.toISOString().split('T')[0];
  }

  calculateBackorderDeliveryDate(shippingAddress) {
    const shipDate = new Date(this.calculateBackorderShipDate());
    const deliveryDate = new Date(shipDate.getTime() + 5 * 24 * 60 * 60 * 1000); // +5 days transit
    return deliveryDate.toISOString().split('T')[0];
  }

  determineOrderStatus(allocations) {
    const totalAllocations = allocations.length;
    const fullyAllocated = allocations.filter(a => a.backorderedQty === 0).length;
    const partiallyAllocated = allocations.filter(a => a.allocatedQty > 0 && a.backorderedQty > 0).length;
    
    if (fullyAllocated === totalAllocations) return 'ALLOCATED';
    if (partiallyAllocated > 0 || fullyAllocated > 0) return 'PARTIALLY_ALLOCATED';
    return 'PENDING';
  }

  // Create new order
  createOrder(orderData, echelonData) {
    const orderId = `ORD${String(Date.now()).slice(-4)}`;
    
    const newOrder = {
      orderId,
      customerId: orderData.customerId,
      orderDate: new Date().toISOString().split('T')[0],
      requestedDeliveryDate: orderData.requestedDeliveryDate,
      priority: orderData.priority || 'MEDIUM',
      orderType: orderData.orderType || 'STANDARD',
      status: 'PENDING',
      lineItems: orderData.lineItems.map((item, index) => ({
        lineId: `${orderId}-LINE${index + 1}`,
        ...item,
        status: 'PENDING'
      })),
      totalValue: orderData.lineItems.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0),
      totalQuantity: orderData.lineItems.reduce((sum, item) => sum + item.quantity, 0),
      shippingAddress: orderData.shippingAddress,
      allocations: [],
      shipments: []
    };
    
    return [newOrder];
  }

  // Process fulfillment and generate shipments
  async processFulfillment(orders, echelonData) {
    const shipments = [];
    const fulfillmentMetrics = {
      totalOrders: orders.length,
      fullyAllocated: 0,
      partiallyAllocated: 0,
      backordered: 0,
      splitShipments: 0,
      avgFulfillmentTime: 0,
      totalFulfillmentCost: 0,
      onTimeDelivery: 0
    };
    
    let totalFulfillmentDays = 0;
    let totalCost = 0;
    let onTimeCount = 0;
    let processedOrders = 0;
    
    for (const order of orders) {
      processedOrders++;
      
      if (order.allocations && order.allocations.length > 0) {
        // Process each allocation into shipments
        const orderShipments = this.createShipmentsFromAllocations(order);
        shipments.push(...orderShipments);
        
        // Calculate metrics
        const hasSplitShipment = order.allocations.some(a => a.allocations && a.allocations.length > 1);
        if (hasSplitShipment) fulfillmentMetrics.splitShipments++;
        
        if (order.status === 'ALLOCATED') fulfillmentMetrics.fullyAllocated++;
        else if (order.status === 'PARTIALLY_ALLOCATED') fulfillmentMetrics.partiallyAllocated++;
        
        const hasBackorder = order.allocations.some(a => a.backorderedQty > 0);
        if (hasBackorder) fulfillmentMetrics.backordered++;
        
        // Calculate fulfillment time
        const orderDate = new Date(order.orderDate);
        if (orderShipments.length > 0) {
          const shipDate = new Date(Math.min(...orderShipments.map(s => new Date(s.estimatedShipDate))));
          const fulfillmentDays = Math.max(0, (shipDate - orderDate) / (1000 * 60 * 60 * 24));
          totalFulfillmentDays += fulfillmentDays;
          
          // Calculate cost
          const orderCost = order.allocations.reduce((sum, a) => 
            sum + (a.allocations ? a.allocations.reduce((aSum, alloc) => aSum + (alloc.cost || 0), 0) : 0), 0);
          totalCost += orderCost;
          
          // Check on-time delivery
          const requestedDate = new Date(order.requestedDeliveryDate);
          const estimatedDelivery = new Date(Math.max(...orderShipments.map(s => new Date(s.estimatedDeliveryDate))));
          if (estimatedDelivery <= requestedDate) onTimeCount++;
        }
      } else {
        // Handle unallocated orders
        const avgFulfillmentTime = 3; // Default 3 days for unallocated
        totalFulfillmentDays += avgFulfillmentTime;
      }
    }
    
    fulfillmentMetrics.avgFulfillmentTime = processedOrders > 0 ? totalFulfillmentDays / processedOrders : 0;
    fulfillmentMetrics.totalFulfillmentCost = totalCost;
    fulfillmentMetrics.onTimeDelivery = processedOrders > 0 ? (onTimeCount / processedOrders) * 100 : 0;
    
    return {
      shipments: shipments.sort((a, b) => new Date(b.createdDate) - new Date(a.createdDate)),
      metrics: fulfillmentMetrics,
      performanceIndicators: this.calculatePerformanceIndicators(fulfillmentMetrics),
      recommendations: this.generateFulfillmentRecommendations(fulfillmentMetrics)
    };
  }

  createShipmentsFromAllocations(order) {
    const shipments = [];
    const shipmentGroups = new Map();
    
    // Group allocations by location and ship date
    for (const lineAllocation of order.allocations) {
      if (lineAllocation.allocations && lineAllocation.allocations.length > 0) {
        for (const allocation of lineAllocation.allocations) {
          if (allocation.status === 'ALLOCATED') {
            const key = `${allocation.locationId}-${allocation.estimatedShipDate}`;
            if (!shipmentGroups.has(key)) {
              shipmentGroups.set(key, []);
            }
            shipmentGroups.get(key).push({
              ...allocation,
              lineId: lineAllocation.lineId,
              sku: lineAllocation.sku
            });
          }
        }
      }
    }
    
    // Create shipments from groups
    let shipmentCounter = 1;
    for (const [key, allocations] of shipmentGroups) {
      const [locationId, shipDate] = key.split('-');
      const location = allocations[0];
      
      const shipment = {
        shipmentId: `SHIP${order.orderId.slice(-4)}-${shipmentCounter}`,
        orderId: order.orderId,
        customerId: order.customerId,
        originLocation: locationId,
        originType: location.locationType,
        destinationAddress: order.shippingAddress,
        createdDate: new Date().toISOString().split('T')[0],
        estimatedShipDate: shipDate,
        estimatedDeliveryDate: location.estimatedDeliveryDate,
        status: this.getRandomShipmentStatus(),
        priority: order.priority,
        items: allocations.map(alloc => ({
          lineId: alloc.lineId,
          sku: alloc.sku,
          quantity: alloc.allocatedQty,
          cost: alloc.cost
        })),
        totalItems: allocations.reduce((sum, alloc) => sum + alloc.allocatedQty, 0),
        totalCost: allocations.reduce((sum, alloc) => sum + alloc.cost, 0),
        carrier: this.selectCarrier(location.locationType, order.orderType),
        trackingNumber: `TRK${Date.now()}${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
        isSplitShipment: shipmentGroups.size > 1
      };
      
      shipments.push(shipment);
      shipmentCounter++;
    }
    
    return shipments;
  }

  getRandomShipmentStatus() {
    const statuses = ['CREATED', 'PICKED', 'PACKED', 'SHIPPED', 'IN_TRANSIT', 'DELIVERED'];
    const weights = [0.15, 0.15, 0.15, 0.25, 0.20, 0.10];
    
    const random = Math.random();
    let cumulative = 0;
    
    for (let i = 0; i < statuses.length; i++) {
      cumulative += weights[i];
      if (random <= cumulative) {
        return statuses[i];
      }
    }
    
    return 'CREATED';
  }

  selectCarrier(locationType, orderType) {
    const carriers = {
      'EXPRESS': ['FedEx Express', 'UPS Next Day', 'DHL Express'],
      'STANDARD': ['FedEx Ground', 'UPS Ground', 'USPS Priority'],
      'BULK': ['FedEx Freight', 'UPS Freight', 'XPO Logistics']
    };
    
    const carrierType = orderType === 'EXPRESS' ? 'EXPRESS' : 
                       orderType === 'BULK' ? 'BULK' : 'STANDARD';
    
    const availableCarriers = carriers[carrierType];
    return availableCarriers[Math.floor(Math.random() * availableCarriers.length)];
  }

  calculatePerformanceIndicators(metrics) {
    return {
      fillRate: ((metrics.fullyAllocated + metrics.partiallyAllocated) / metrics.totalOrders) * 100,
      perfectOrderRate: (metrics.fullyAllocated / metrics.totalOrders) * 100,
      splitShipmentRate: (metrics.splitShipments / metrics.totalOrders) * 100,
      backorderRate: (metrics.backordered / metrics.totalOrders) * 100,
      avgCostPerOrder: metrics.totalFulfillmentCost / metrics.totalOrders,
      fulfillmentEfficiency: Math.max(0, 100 - (metrics.avgFulfillmentTime * 10))
    };
  }

  generateFulfillmentRecommendations(metrics) {
    const recommendations = [];
    
    if (metrics.onTimeDelivery < 85) {
      recommendations.push({
        type: 'PERFORMANCE',
        priority: 'HIGH',
        title: 'Improve On-Time Delivery',
        description: `Current on-time delivery rate is ${metrics.onTimeDelivery.toFixed(1)}%`,
        action: 'Review allocation rules and consider adding more regional warehouses'
      });
    }
    
    if ((metrics.splitShipments / metrics.totalOrders) > 0.3) {
      recommendations.push({
        type: 'EFFICIENCY',
        priority: 'MEDIUM',
        title: 'Reduce Split Shipments',
        description: `${((metrics.splitShipments / metrics.totalOrders) * 100).toFixed(1)}% of orders require split shipments`,
        action: 'Optimize inventory distribution across locations'
      });
    }
    
    if ((metrics.backordered / metrics.totalOrders) > 0.15) {
      recommendations.push({
        type: 'INVENTORY',
        priority: 'HIGH',
        title: 'Address Backorder Issues',
        description: `${((metrics.backordered / metrics.totalOrders) * 100).toFixed(1)}% of orders have backorders`,
        action: 'Increase safety stock levels for high-demand SKUs'
      });
    }
    
    if (metrics.avgFulfillmentTime > 3) {
      recommendations.push({
        type: 'SPEED',
        priority: 'MEDIUM',
        title: 'Improve Fulfillment Speed',
        description: `Average fulfillment time is ${metrics.avgFulfillmentTime.toFixed(1)} days`,
        action: 'Implement automated picking and packing systems'
      });
    }
    
    return recommendations;
  }

  // Update shipment status
  updateShipmentStatus(shipmentId, newStatus, fulfillmentData) {
    const updatedShipments = fulfillmentData.shipments.map(shipment => {
      if (shipment.shipmentId === shipmentId) {
        return {
          ...shipment,
          status: newStatus,
          lastUpdated: new Date().toISOString()
        };
      }
      return shipment;
    });
    
    return {
      ...fulfillmentData,
      shipments: updatedShipments
    };
  }
}