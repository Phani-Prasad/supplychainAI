import React, { useState } from 'react';

const ForecastResults = ({ forecasts, config }) => {
  const [viewMode, setViewMode] = useState('chart');

  if (!forecasts || forecasts.length === 0) {
    return (
      <div className="card">
        <h3>📈 Forecast Results</h3>
        <p>No forecast data available. Generate a forecast to see results.</p>
      </div>
    );
  }

  const renderChart = () => {
    const maxValue = Math.max(...forecasts.map(f => f.forecast));
    const minValue = Math.min(...forecasts.map(f => f.forecast));
    const range = maxValue - minValue;

    return (
      <div className="forecast-chart">
        <div className="chart-header">
          <h4>Forecast Visualization</h4>
          <div className="chart-legend">
            <span className="legend-item">
              <span className="legend-color forecast"></span>
              Forecast
            </span>
            <span className="legend-item">
              <span className="legend-color confidence"></span>
              Confidence Interval
            </span>
          </div>
        </div>
        
        <div className="chart-container">
          {forecasts.map((point, index) => {
            const height = range > 0 ? ((point.forecast - minValue) / range) * 100 : 50;
            const confidenceHeight = range > 0 ? ((point.upperBound - point.lowerBound) / range) * 100 : 10;
            
            return (
              <div key={index} className="chart-bar-container">
                <div 
                  className="confidence-interval"
                  style={{
                    height: `${confidenceHeight}%`,
                    bottom: `${height - confidenceHeight/2}%`
                  }}
                />
                <div 
                  className="forecast-bar"
                  style={{ height: `${height}%` }}
                />
                <div className="chart-label">
                  {point.period}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const renderTable = () => (
    <div className="forecast-table">
      <table>
        <thead>
          <tr>
            <th>Period</th>
            <th>Forecast</th>
            <th>Lower Bound</th>
            <th>Upper Bound</th>
            <th>Confidence</th>
          </tr>
        </thead>
        <tbody>
          {forecasts.map((point, index) => (
            <tr key={index}>
              <td>{point.period}</td>
              <td>{point.forecast.toFixed(2)}</td>
              <td>{point.lowerBound.toFixed(2)}</td>
              <td>{point.upperBound.toFixed(2)}</td>
              <td>{(point.confidence * 100).toFixed(1)}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const totalForecast = forecasts.reduce((sum, f) => sum + f.forecast, 0);
  const avgConfidence = forecasts.reduce((sum, f) => sum + f.confidence, 0) / forecasts.length;

  return (
    <div className="card">
      <div className="card-header">
        <h3>📈 Forecast Results</h3>
        <div className="view-toggle">
          <button 
            className={`btn ${viewMode === 'chart' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setViewMode('chart')}
          >
            📊 Chart
          </button>
          <button 
            className={`btn ${viewMode === 'table' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setViewMode('table')}
          >
            📋 Table
          </button>
        </div>
      </div>

      <div className="forecast-summary">
        <div className="summary-item">
          <span className="summary-label">SKU:</span>
          <span className="summary-value">{config.sku}</span>
        </div>
        <div className="summary-item">
          <span className="summary-label">Location:</span>
          <span className="summary-value">{config.location}</span>
        </div>
        <div className="summary-item">
          <span className="summary-label">Model:</span>
          <span className="summary-value">{config.model.toUpperCase()}</span>
        </div>
        <div className="summary-item">
          <span className="summary-label">Total Forecast:</span>
          <span className="summary-value">{totalForecast.toFixed(2)}</span>
        </div>
        <div className="summary-item">
          <span className="summary-label">Avg Confidence:</span>
          <span className="summary-value">{(avgConfidence * 100).toFixed(1)}%</span>
        </div>
      </div>

      {viewMode === 'chart' ? renderChart() : renderTable()}

      <div className="forecast-insights">
        <h4>📊 Key Insights</h4>
        <ul>
          <li>
            <strong>Trend:</strong> {
              forecasts[forecasts.length - 1].forecast > forecasts[0].forecast 
                ? '📈 Increasing demand trend detected'
                : '📉 Decreasing demand trend detected'
            }
          </li>
          <li>
            <strong>Volatility:</strong> {
              avgConfidence > 0.8 
                ? '✅ High confidence predictions'
                : avgConfidence > 0.6 
                ? '⚠️ Moderate confidence predictions'
                : '🔴 Low confidence predictions'
            }
          </li>
          <li>
            <strong>Peak Period:</strong> Period {
              forecasts.findIndex(f => f.forecast === Math.max(...forecasts.map(p => p.forecast))) + 1
            } shows highest demand
          </li>
        </ul>
      </div>
    </div>
  );
};

export default ForecastResults;