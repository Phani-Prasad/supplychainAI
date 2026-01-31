import React from 'react';

const ForecastConfiguration = ({ config, onConfigChange, data, onGenerate, isLoading }) => {
  const uniqueSkus = [...new Set(data.map(d => d.sku))];
  const uniqueLocations = [...new Set(data.map(d => d.location))];

  const handleConfigChange = (field, value) => {
    onConfigChange({
      ...config,
      [field]: value
    });
  };

  return (
    <div className="card">
      <h3>⚙️ Forecast Configuration</h3>
      
      <div className="form-group">
        <label>SKU</label>
        <select 
          value={config.sku} 
          onChange={(e) => handleConfigChange('sku', e.target.value)}
        >
          <option value="">Select SKU</option>
          {uniqueSkus.map(sku => (
            <option key={sku} value={sku}>{sku}</option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label>Location</label>
        <select 
          value={config.location} 
          onChange={(e) => handleConfigChange('location', e.target.value)}
        >
          <option value="">Select Location</option>
          {uniqueLocations.map(location => (
            <option key={location} value={location}>{location}</option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label>Forecast Horizon (periods)</label>
        <input
          type="number"
          value={config.horizon}
          onChange={(e) => handleConfigChange('horizon', parseInt(e.target.value))}
          min="1"
          max="52"
        />
      </div>

      <div className="form-group">
        <label>Model Type</label>
        <select 
          value={config.model} 
          onChange={(e) => handleConfigChange('model', e.target.value)}
        >
          <option value="lstm">LSTM Neural Network</option>
          <option value="arima">ARIMA</option>
          <option value="exponential">Exponential Smoothing</option>
          <option value="ensemble">Ensemble Model</option>
        </select>
      </div>

      <div className="model-info">
        <h4>Model Information</h4>
        {config.model === 'lstm' && (
          <p>🧠 Long Short-Term Memory neural network for complex pattern recognition</p>
        )}
        {config.model === 'arima' && (
          <p>📈 AutoRegressive Integrated Moving Average for time series analysis</p>
        )}
        {config.model === 'exponential' && (
          <p>📊 Exponential smoothing for trend and seasonality detection</p>
        )}
        {config.model === 'ensemble' && (
          <p>🎯 Combines multiple models for improved accuracy</p>
        )}
      </div>

      <button 
        className="btn btn-primary btn-full"
        onClick={onGenerate}
        disabled={isLoading || !config.sku || !config.location || !data.length}
      >
        {isLoading ? '🔄 Generating Forecast...' : '🚀 Generate Forecast'}
      </button>

      {data.length > 0 && (
        <div className="data-summary">
          <h4>Data Summary</h4>
          <div className="summary-stats">
            <div className="stat">
              <span className="stat-label">Records:</span>
              <span className="stat-value">{data.length}</span>
            </div>
            <div className="stat">
              <span className="stat-label">SKUs:</span>
              <span className="stat-value">{uniqueSkus.length}</span>
            </div>
            <div className="stat">
              <span className="stat-label">Locations:</span>
              <span className="stat-value">{uniqueLocations.length}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ForecastConfiguration;