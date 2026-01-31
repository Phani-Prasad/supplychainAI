export class InventoryOptimizer {
  constructor() {
    this.serviceLevel = 0.95; // Default 95% service level
  }

  // Calculate safety stock using statistical method
  calculateSafetyStock(demandData, leadTime, serviceLevel = 0.95) {
    const demands = demandData.map(d => d.demand);
    const mean = demands.reduce((a, b) => a + b, 0) / demands.length;
    const variance = demands.reduce((sum, demand) => sum + Math.pow(demand - mean, 2), 0) / demands.length;
    const stdDev = Math.sqrt(variance);
    
    // Z-score for service level
    const zScores = {
      0.90: 1.28,
      0.95: 1.65,
      0.97: 1.88,
      0.99: 2.33
    };
    
    const zScore = zScores[serviceLevel] || 1.65;
    const safetyStock = zScore * stdDev * Math.sqrt(leadTime);
    
    return {
      safetyStock: Math.ceil(safetyStock),
      avgDemand: mean,
      demandStdDev: stdDev,
      serviceLevel: serviceLevel,
      zScore: zScore
    };
  }

  // Calculate reorder point
  calculateReorderPoint(avgDemand, leadTime, safetyStock) {
    const reorderPoint = (avgDemand * leadTime) + safetyStock;
    return Math.ceil(reorderPoint);
  }

  // Economic Order Quantity (EOQ)
  calculateEOQ(annualDemand, orderingCost, holdingCost) {
    if (holdingCost <= 0) return 0;
    const eoq = Math.sqrt((2 * annualDemand * orderingCost) / holdingCost);
    return Math.ceil(eoq);
  }

  // ABC Analysis
  performABCAnalysis(skuData) {
    // Calculate annual value for each SKU
    const skuValues = skuData.map(sku => ({
      ...sku,
      annualValue: sku.annualDemand * sku.unitCost
    })).sort((a, b) => b.annualValue - a.annualValue);

    const totalValue = skuValues.reduce((sum, sku) => sum + sku.annualValue, 0);
    let cumulativeValue = 0;

    return skuValues.map(sku => {
      cumulativeValue += sku.annualValue;
      const cumulativePercentage = (cumulativeValue / totalValue) * 100;
      
      let category;
      if (cumulativePercentage <= 80) category = 'A';
      else if (cumulativePercentage <= 95) category = 'B';
      else category = 'C';

      return {
        ...sku,
        category,
        valuePercentage: (sku.annualValue / totalValue) * 100,
        cumulativePercentage
      };
    });
  }

  // Multi-echelon inventory optimization
  optimizeMultiEchelon(networkData) {
    const echelons = ['Supplier', 'Distribution Center', 'Regional Warehouse', 'Retail Store'];
    
    return networkData.map(location => {
      const echelonLevel = echelons.indexOf(location.type);
      const downstreamDemand = location.downstreamDemand || location.demand;
      
      // Adjust safety stock based on echelon level
      const echelonMultiplier = [1.5, 1.3, 1.1, 1.0][echelonLevel] || 1.0;
      const adjustedSafetyStock = location.safetyStock * echelonMultiplier;
      
      // Calculate inventory position
      const inventoryPosition = location.onHand + location.onOrder - location.backorders;
      const excessInventory = Math.max(0, inventoryPosition - location.reorderPoint);
      
      return {
        ...location,
        echelonLevel,
        adjustedSafetyStock: Math.ceil(adjustedSafetyStock),
        inventoryPosition,
        excessInventory,
        recommendedAction: this.getRecommendedAction(location, inventoryPosition),
        riskLevel: this.calculateRiskLevel(location, inventoryPosition)
      };
    });
  }

  getRecommendedAction(location, inventoryPosition) {
    if (inventoryPosition <= location.reorderPoint) {
      return 'URGENT_REORDER';
    } else if (inventoryPosition <= location.reorderPoint * 1.2) {
      return 'MONITOR_CLOSELY';
    } else if (inventoryPosition > location.maxStock) {
      return 'REDUCE_ORDERS';
    }
    return 'NORMAL';
  }

  calculateRiskLevel(location, inventoryPosition) {
    const ratio = inventoryPosition / location.reorderPoint;
    if (ratio <= 0.8) return 'HIGH';
    if (ratio <= 1.2) return 'MEDIUM';
    return 'LOW';
  }

  // Main optimization method
  async optimizeInventory(historicalData, forecasts, config) {
    const filteredData = historicalData.filter(d => 
      d.sku === config.sku && d.location === config.location
    );

    if (filteredData.length === 0) {
      throw new Error('No data available for optimization');
    }

    // Calculate basic parameters
    const leadTime = 7; // Default 7 days lead time
    const orderingCost = 50; // Default ordering cost
    const holdingCostRate = 0.25; // 25% annual holding cost
    const unitCost = filteredData[0]?.price || 10;
    const holdingCost = unitCost * holdingCostRate;

    // Safety stock calculation
    const safetyStockData = this.calculateSafetyStock(filteredData, leadTime, 0.95);
    
    // Reorder point
    const reorderPoint = this.calculateReorderPoint(
      safetyStockData.avgDemand, 
      leadTime, 
      safetyStockData.safetyStock
    );

    // EOQ calculation
    const annualDemand = safetyStockData.avgDemand * 365;
    const eoq = this.calculateEOQ(annualDemand, orderingCost, holdingCost);

    // Maximum stock level
    const maxStock = reorderPoint + eoq;

    // Current inventory simulation
    const currentOnHand = Math.floor(safetyStockData.avgDemand * (5 + Math.random() * 10));
    const onOrder = Math.floor(eoq * (0.3 + Math.random() * 0.4));
    const backorders = Math.max(0, Math.floor((Math.random() - 0.8) * 20));

    // Calculate costs
    const annualOrderingCost = (annualDemand / eoq) * orderingCost;
    const annualHoldingCost = (eoq / 2) * holdingCost;
    const totalAnnualCost = annualOrderingCost + annualHoldingCost;

    // Stockout probability
    const inventoryPosition = currentOnHand + onOrder - backorders;
    const stockoutProbability = this.calculateStockoutProbability(
      inventoryPosition, 
      reorderPoint, 
      safetyStockData.demandStdDev
    );

    // Generate recommendations
    const recommendations = this.generateRecommendations({
      inventoryPosition,
      reorderPoint,
      maxStock,
      eoq,
      stockoutProbability,
      forecasts
    });

    return {
      sku: config.sku,
      location: config.location,
      safetyStock: safetyStockData.safetyStock,
      reorderPoint,
      eoq,
      maxStock,
      currentInventory: {
        onHand: currentOnHand,
        onOrder: onOrder,
        backorders: backorders,
        inventoryPosition: inventoryPosition
      },
      costs: {
        annualOrderingCost: Math.round(annualOrderingCost),
        annualHoldingCost: Math.round(annualHoldingCost),
        totalAnnualCost: Math.round(totalAnnualCost),
        unitCost: unitCost
      },
      performance: {
        serviceLevel: safetyStockData.serviceLevel,
        stockoutProbability: stockoutProbability,
        turnoverRate: annualDemand / ((currentOnHand + safetyStockData.safetyStock) / 2),
        fillRate: Math.max(0.85, 1 - stockoutProbability)
      },
      parameters: {
        leadTime,
        avgDemand: safetyStockData.avgDemand,
        demandStdDev: safetyStockData.demandStdDev,
        orderingCost,
        holdingCost,
        zScore: safetyStockData.zScore
      },
      recommendations,
      riskLevel: inventoryPosition <= reorderPoint ? 'HIGH' : 
                 inventoryPosition <= reorderPoint * 1.2 ? 'MEDIUM' : 'LOW'
    };
  }

  calculateStockoutProbability(inventoryPosition, reorderPoint, demandStdDev) {
    if (demandStdDev === 0) return 0;
    
    const z = (inventoryPosition - reorderPoint) / demandStdDev;
    
    // Approximate normal CDF
    const probability = 0.5 * (1 + Math.sign(z) * Math.sqrt(1 - Math.exp(-2 * z * z / Math.PI)));
    return Math.max(0, Math.min(1, 1 - probability));
  }

  generateRecommendations(data) {
    const recommendations = [];
    
    if (data.inventoryPosition <= data.reorderPoint) {
      recommendations.push({
        type: 'URGENT',
        title: 'Immediate Reorder Required',
        description: `Inventory position (${data.inventoryPosition}) is at or below reorder point (${data.reorderPoint})`,
        action: `Order ${data.eoq} units immediately`,
        priority: 'HIGH'
      });
    }

    if (data.stockoutProbability > 0.1) {
      recommendations.push({
        type: 'WARNING',
        title: 'High Stockout Risk',
        description: `${(data.stockoutProbability * 100).toFixed(1)}% probability of stockout`,
        action: 'Consider increasing safety stock or reducing lead time',
        priority: 'MEDIUM'
      });
    }

    if (data.inventoryPosition > data.maxStock) {
      recommendations.push({
        type: 'INFO',
        title: 'Excess Inventory',
        description: `Inventory position exceeds maximum stock level`,
        action: 'Consider reducing order quantities or promotional activities',
        priority: 'LOW'
      });
    }

    // Forecast-based recommendations
    const avgForecast = data.forecasts.reduce((sum, f) => sum + f.predicted, 0) / data.forecasts.length;
    const currentAvg = data.inventoryPosition / 7; // Assuming weekly data
    
    if (avgForecast > currentAvg * 1.2) {
      recommendations.push({
        type: 'FORECAST',
        title: 'Demand Increase Expected',
        description: `Forecast shows ${((avgForecast / currentAvg - 1) * 100).toFixed(1)}% demand increase`,
        action: 'Consider increasing safety stock and order quantities',
        priority: 'MEDIUM'
      });
    }

    return recommendations;
  }

  // Generate multi-echelon network view
  async generateMultiEchelonView(data) {
    const locations = [...new Set(data.map(d => d.location))];
    const skus = [...new Set(data.map(d => d.sku))];
    
    const echelonTypes = ['Supplier', 'Distribution Center', 'Regional Warehouse', 'Retail Store'];
    
    return locations.map((location, index) => {
      const locationData = data.filter(d => d.location === location);
      const avgDemand = locationData.reduce((sum, d) => sum + d.demand, 0) / locationData.length;
      
      const echelonType = echelonTypes[index % echelonTypes.length];
      const leadTime = echelonType === 'Supplier' ? 14 : 
                      echelonType === 'Distribution Center' ? 7 : 
                      echelonType === 'Regional Warehouse' ? 3 : 1;
      
      const safetyStock = Math.ceil(avgDemand * Math.sqrt(leadTime) * 1.65);
      const reorderPoint = Math.ceil(avgDemand * leadTime + safetyStock);
      const onHand = Math.floor(avgDemand * (3 + Math.random() * 7));
      const onOrder = Math.floor(avgDemand * (1 + Math.random() * 2));
      
      return {
        location,
        type: echelonType,
        skuCount: skus.length,
        avgDemand: Math.round(avgDemand),
        leadTime,
        safetyStock,
        reorderPoint,
        maxStock: reorderPoint + Math.ceil(avgDemand * 14), // 2 weeks supply
        onHand,
        onOrder,
        backorders: Math.max(0, Math.floor((Math.random() - 0.9) * 10)),
        downstreamDemand: avgDemand * (1 + Math.random() * 0.2),
        capacity: Math.ceil(avgDemand * 30), // Monthly capacity
        utilization: (avgDemand * 30) / (avgDemand * 35), // 85% utilization
        coordinates: {
          x: 100 + (index % 3) * 200,
          y: 100 + Math.floor(index / 3) * 150
        }
      };
    });
  }
}