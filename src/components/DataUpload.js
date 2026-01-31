import React, { useState } from 'react';

const DataUpload = ({ onDataUpload }) => {
  const [dragActive, setDragActive] = useState(false);

  const generateSampleData = () => {
    console.log('Generate Sample Data button clicked!');
    try {
      const sampleData = [];
      const skus = ['SKU001', 'SKU002', 'SKU003', 'SKU004', 'SKU005'];
      const locations = ['NYC', 'LA', 'CHI', 'MIA', 'SEA'];
      
      for (let i = 0; i < 90; i++) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        
        skus.forEach(sku => {
          locations.forEach(location => {
            sampleData.push({
              id: sampleData.length,
              date: date.toISOString().split('T')[0],
              sku,
              location,
              demand: Math.floor(Math.random() * 100) + 20 + (Math.sin(i / 7) * 10), // Weekly seasonality
              price: 10 + Math.random() * 5,
              promotion: Math.random() > 0.85,
              seasonality: 1 + Math.sin(i / 30) * 0.2 // Monthly seasonality
            });
          });
        });
      }
      
      console.log('Generated sample data:', sampleData.length, 'records');
      
      if (onDataUpload) {
        onDataUpload(sampleData);
        console.log('Data uploaded successfully');
      } else {
        console.error('onDataUpload callback is not provided');
      }
    } catch (error) {
      console.error('Error generating sample data:', error);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFile = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target.result;
        const lines = text.split('\n');
        const headers = lines[0].split(',').map(h => h.trim());
        
        const data = lines.slice(1).filter(line => line.trim()).map((line, index) => {
          const values = line.split(',').map(v => v.trim());
          const row = { id: index };
          
          headers.forEach((header, i) => {
            const value = values[i];
            if (header === 'demand' || header === 'price' || header === 'seasonality') {
              row[header] = parseFloat(value) || 0;
            } else if (header === 'promotion') {
              row[header] = value.toLowerCase() === 'true' || value === '1';
            } else {
              row[header] = value;
            }
          });
          
          return row;
        });
        
        onDataUpload(data);
      } catch (error) {
        console.error('Error parsing CSV:', error);
        alert('Error parsing CSV file. Please check the format.');
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="card">
      <h3>📊 Data Upload</h3>
      
      <div 
        className={`upload-area ${dragActive ? 'drag-active' : ''}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <div className="upload-content">
          <div className="upload-icon">📁</div>
          <p>Drag & drop CSV file here</p>
          <p className="upload-hint">Expected columns: date, sku, location, demand, price, promotion, seasonality</p>
          
          <input
            type="file"
            accept=".csv"
            onChange={(e) => e.target.files[0] && handleFile(e.target.files[0])}
            style={{ display: 'none' }}
            id="file-input"
          />
          <label htmlFor="file-input" className="btn btn-secondary">
            Choose File
          </label>
        </div>
      </div>
      
      <div className="upload-actions">
        <button 
          className="btn btn-primary"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            console.log('Button clicked - calling generateSampleData');
            generateSampleData();
          }}
          type="button"
        >
          Generate Sample Data
        </button>
      </div>
    </div>
  );
};

export default DataUpload;