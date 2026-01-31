import React, { useState, useEffect } from 'react';

const GeminiConfig = ({ aiAgentManager, onConfigUpdate }) => {
  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState('gemini-2.0-flash-exp');
  const [isConfigured, setIsConfigured] = useState(false);
  const [showConfig, setShowConfig] = useState(false);
  const [testResult, setTestResult] = useState(null);

  useEffect(() => {
    // Check if API key is already configured
    const envKey = process.env.REACT_APP_GEMINI_API_KEY;
    if (envKey && envKey !== 'YOUR_ACTUAL_GEMINI_API_KEY_HERE') {
      setApiKey(envKey);
      setIsConfigured(true);
      if (aiAgentManager) {
        aiAgentManager.configureLLM(envKey, model);
      }
    }
  }, [aiAgentManager, model]);

  const handleSaveConfig = () => {
    if (!apiKey.trim()) {
      alert('Please enter a valid API key');
      return;
    }

    if (aiAgentManager) {
      aiAgentManager.configureLLM(apiKey, model);
      setIsConfigured(true);
      setShowConfig(false);
      
      if (onConfigUpdate) {
        onConfigUpdate({ apiKey, model, enabled: true });
      }
      
      console.log('Gemini API configured successfully');
    }
  };

  const handleTestConnection = async () => {
    if (!apiKey.trim()) {
      alert('Please enter an API key first');
      return;
    }

    setTestResult({ testing: true });

    try {
      // Test the API key with a simple request
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: "Say 'Hello' if you can hear me."
            }]
          }]
        })
      });

      if (response.ok) {
        const data = await response.json();
        setTestResult({ 
          success: true, 
          message: 'API key is valid and working!',
          response: data.candidates?.[0]?.content?.parts?.[0]?.text || 'Connected successfully'
        });
      } else {
        const errorData = await response.json();
        setTestResult({ 
          success: false, 
          message: `API Error: ${errorData.error?.message || 'Invalid API key or request'}` 
        });
      }
    } catch (error) {
      setTestResult({ 
        success: false, 
        message: `Connection Error: ${error.message}` 
      });
    }
  };

  const handleDisable = () => {
    if (aiAgentManager) {
      aiAgentManager.configureLLM('', model);
      setIsConfigured(false);
      
      if (onConfigUpdate) {
        onConfigUpdate({ apiKey: '', model, enabled: false });
      }
    }
  };

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <h3>🧠 Gemini AI Configuration</h3>
        <div style={{ display: 'flex', gap: '8px' }}>
          <span style={{
            padding: '4px 12px',
            borderRadius: '12px',
            fontSize: '0.8rem',
            fontWeight: 'bold',
            background: isConfigured ? '#28a745' : '#6c757d',
            color: 'white'
          }}>
            {isConfigured ? '✅ Active' : '❌ Not Configured'}
          </span>
          <button 
            className="btn btn-secondary"
            onClick={() => setShowConfig(!showConfig)}
            style={{ padding: '6px 12px', fontSize: '0.8rem' }}
          >
            ⚙️ {showConfig ? 'Hide' : 'Configure'}
          </button>
        </div>
      </div>

      {/* Current Status */}
      <div style={{ 
        background: isConfigured ? '#d4edda' : '#f8d7da', 
        padding: '12px', 
        borderRadius: '6px', 
        marginBottom: '16px',
        border: `1px solid ${isConfigured ? '#c3e6cb' : '#f5c6cb'}`
      }}>
        <strong>Status:</strong> {isConfigured ? 
          '🟢 Gemini AI is active and will provide intelligent responses' : 
          '🔴 Running in template mode - responses will be pre-defined templates'
        }
        {isConfigured && (
          <div style={{ marginTop: '8px', fontSize: '0.9rem' }}>
            <strong>Model:</strong> {model}<br />
            <strong>API Key:</strong> {apiKey ? `${apiKey.substring(0, 8)}...${apiKey.substring(apiKey.length - 4)}` : 'Not set'}
          </div>
        )}
      </div>

      {/* Configuration Form */}
      {showConfig && (
        <div style={{ 
          background: '#f8f9fa', 
          padding: '16px', 
          borderRadius: '8px', 
          border: '1px solid #e1e5e9' 
        }}>
          <h4>API Configuration</h4>
          
          <div className="form-group">
            <label>Gemini API Key</label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="Enter your Gemini API key (AIza...)"
              style={{ fontFamily: 'monospace' }}
            />
            <small style={{ color: '#666', fontSize: '0.8rem' }}>
              Get your API key from: <a href="https://makersuite.google.com/app/apikey" target="_blank" rel="noopener noreferrer">
                Google AI Studio
              </a>
            </small>
          </div>

          <div className="form-group">
            <label>Model</label>
            <select value={model} onChange={(e) => setModel(e.target.value)}>
              <option value="gemini-2.0-flash-exp">Gemini 2.0 Flash (Experimental)</option>
              <option value="gemini-1.5-pro">Gemini 1.5 Pro</option>
              <option value="gemini-1.5-flash">Gemini 1.5 Flash</option>
            </select>
          </div>

          <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
            <button className="btn btn-primary" onClick={handleSaveConfig}>
              💾 Save Configuration
            </button>
            <button className="btn btn-secondary" onClick={handleTestConnection}>
              🧪 Test Connection
            </button>
            {isConfigured && (
              <button className="btn btn-warning" onClick={handleDisable}>
                ❌ Disable AI
              </button>
            )}
          </div>

          {/* Test Result */}
          {testResult && (
            <div style={{ 
              marginTop: '16px',
              padding: '12px',
              borderRadius: '6px',
              background: testResult.testing ? '#fff3cd' : testResult.success ? '#d4edda' : '#f8d7da',
              border: `1px solid ${testResult.testing ? '#ffeaa7' : testResult.success ? '#c3e6cb' : '#f5c6cb'}`
            }}>
              {testResult.testing ? (
                <div>🔄 Testing API connection...</div>
              ) : (
                <div>
                  <strong>{testResult.success ? '✅ Success:' : '❌ Error:'}</strong> {testResult.message}
                  {testResult.response && (
                    <div style={{ marginTop: '8px', fontStyle: 'italic' }}>
                      Response: "{testResult.response}"
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Setup Instructions */}
      {!isConfigured && !showConfig && (
        <div style={{ 
          background: '#e7f3ff', 
          padding: '16px', 
          borderRadius: '8px', 
          border: '1px solid #b3d9ff' 
        }}>
          <h5>🚀 Quick Setup</h5>
          <p style={{ margin: '8px 0' }}>To enable AI-powered responses:</p>
          <ol style={{ margin: '8px 0', paddingLeft: '20px' }}>
            <li>Get your free API key from <a href="https://makersuite.google.com/app/apikey" target="_blank" rel="noopener noreferrer">Google AI Studio</a></li>
            <li>Click "Configure" above and enter your API key</li>
            <li>Test the connection and save</li>
          </ol>
          <p style={{ margin: '8px 0', fontSize: '0.9rem', color: '#666' }}>
            <strong>Alternative:</strong> Add <code>REACT_APP_GEMINI_API_KEY=your_key_here</code> to your <code>.env</code> file
          </p>
        </div>
      )}
    </div>
  );
};

export default GeminiConfig;