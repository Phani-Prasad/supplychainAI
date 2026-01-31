import React, { useState } from 'react';

const ModelPerformance = ({ performance }) => {
  const [selectedMetric, setSelectedMetric] = useState('accuracy');

  if (!performance) {
    return (
      <div className="card">
        <h3>📊 Model Performance</h3>
        <p>No performance data available.</p>
      </div>
    );
  }

  const getPerformanceColor = (value, metric) => {
    if (metric === 'accuracy' || metric === 'r2Score') {
      if (value >= 0.9) return 'excellent';
      if (value >= 0.8) return 'good';
      if (value >= 0.7) return 'fair';
      return 'poor';
    } else {
      // For error metrics (lower is better)
      if (value <= 0.1) return 'excellent';
      if (value <= 0.2) return 'good';
      if (value <= 0.3) return 'fair';
      return 'poor';
    }
  };

  const getPerformanceIcon = (value, metric) => {
    const color = getPerformanceColor(value, metric);
    switch (color) {
      case 'excellent': return '🟢';
      case 'good': return '🟡';
      case 'fair': return '🟠';
      case 'poor': return '🔴';
      default: return '⚪';
    }
  };

  const formatValue = (value, metric) => {
    if (metric === 'accuracy' || metric === 'r2Score') {
      return `${(value * 100).toFixed(1)}%`;
    }
    return value.toFixed(4);
  };

  const metrics = [
    { key: 'accuracy', label: 'Accuracy', description: 'Overall prediction accuracy' },
    { key: 'mae', label: 'MAE', description: 'Mean Absolute Error' },
    { key: 'mse', label: 'MSE', description: 'Mean Squared Error' },
    { key: 'rmse', label: 'RMSE', description: 'Root Mean Squared Error' },
    { key: 'mape', label: 'MAPE', description: 'Mean Absolute Percentage Error' },
    { key: 'r2Score', label: 'R² Score', description: 'Coefficient of Determination' }
  ];

  const renderMetricCard = (metric) => {
    const value = performance[metric.key];
    if (value === undefined || value === null) return null;

    return (
      <div 
        key={metric.key}
        className={`metric-card ${selectedMetric === metric.key ? 'selected' : ''}`}
        onClick={() => setSelectedMetric(metric.key)}
      >
        <div className="metric-header">
          <span className="metric-icon">
            {getPerformanceIcon(value, metric.key)}
          </span>
          <span className="metric-label">{metric.label}</span>
        </div>
        <div className="metric-value">
          {formatValue(value, metric.key)}
        </div>
        <div className="metric-description">
          {metric.description}
        </div>
      </div>
    );
  };

  const renderDetailedView = () => {
    const metric = metrics.find(m => m.key === selectedMetric);
    const value = performance[selectedMetric];
    
    if (!metric || value === undefined) return null;

    return (
      <div className="metric-details">
        <h4>{metric.label} Details</h4>
        <div className="detail-content">
          <div className="detail-value">
            <span className="detail-icon">
              {getPerformanceIcon(value, selectedMetric)}
            </span>
            <span className="detail-number">
              {formatValue(value, selectedMetric)}
            </span>
          </div>
          
          <div className="detail-interpretation">
            <h5>Interpretation:</h5>
            <p>{getInterpretation(selectedMetric, value)}</p>
          </div>

          {selectedMetric === 'accuracy' && (
            <div className="accuracy-breakdown">
              <h5>Performance Levels:</h5>
              <div className="performance-levels">
                <div className="level excellent">🟢 Excellent: ≥90%</div>
                <div className="level good">🟡 Good: 80-89%</div>
                <div className="level fair">🟠 Fair: 70-79%</div>
                <div className="level poor">🔴 Poor: &lt;70%</div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  const getInterpretation = (metric, value) => {
    switch (metric) {
      case 'accuracy':
        if (value >= 0.9) return 'Excellent model performance with very high accuracy.';
        if (value >= 0.8) return 'Good model performance with reliable predictions.';
        if (value >= 0.7) return 'Fair model performance, consider model tuning.';
        return 'Poor model performance, significant improvements needed.';
      
      case 'mae':
        return `On average, predictions deviate by ${value.toFixed(2)} units from actual values.`;
      
      case 'mse':
        return `Mean squared error of ${value.toFixed(4)}. Lower values indicate better performance.`;
      
      case 'rmse':
        return `Root mean squared error of ${value.toFixed(2)} units. Penalizes larger errors more heavily.`;
      
      case 'mape':
        return `Mean absolute percentage error of ${(value * 100).toFixed(1)}%. Shows relative prediction accuracy.`;
      
      case 'r2Score':
        if (value >= 0.9) return 'Excellent model fit - explains most of the variance in data.';
        if (value >= 0.7) return 'Good model fit - explains significant portion of variance.';
        if (value >= 0.5) return 'Moderate model fit - some predictive power.';
        return 'Poor model fit - limited predictive capability.';
      
      default:
        return 'Performance metric for model evaluation.';
    }
  };

  const overallScore = (performance.accuracy || 0) * 100;

  return (
    <div className="card">
      <div className="card-header">
        <h3>📊 Model Performance</h3>
        <div className="overall-score">
          <span className="score-label">Overall Score:</span>
          <span className={`score-value ${getPerformanceColor(performance.accuracy || 0, 'accuracy')}`}>
            {overallScore.toFixed(1)}%
          </span>
        </div>
      </div>

      <div className="performance-grid">
        {metrics.map(renderMetricCard).filter(Boolean)}
      </div>

      {renderDetailedView()}

      <div className="performance-summary">
        <h4>📈 Performance Summary</h4>
        <div className="summary-insights">
          <div className="insight">
            <strong>Model Quality:</strong> {
              overallScore >= 90 ? '🟢 Excellent' :
              overallScore >= 80 ? '🟡 Good' :
              overallScore >= 70 ? '🟠 Fair' : '🔴 Needs Improvement'
            }
          </div>
          <div className="insight">
            <strong>Recommendation:</strong> {
              overallScore >= 85 
                ? 'Model is ready for production use.'
                : overallScore >= 70
                ? 'Consider additional training or feature engineering.'
                : 'Significant model improvements required before deployment.'
            }
          </div>
        </div>
      </div>
    </div>
  );
};

export default ModelPerformance;