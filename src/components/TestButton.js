import React from 'react';

const TestButton = () => {
  const handleClick = () => {
    console.log('TEST BUTTON CLICKED - React events are working!');
    alert('Test button works! React events are functioning.');
  };

  return (
    <div style={{ 
      position: 'fixed', 
      top: '10px', 
      right: '10px', 
      zIndex: 9999,
      background: 'red',
      color: 'white',
      padding: '10px',
      borderRadius: '5px',
      cursor: 'pointer'
    }}>
      <button 
        onClick={handleClick}
        style={{
          background: 'blue',
          color: 'white',
          border: 'none',
          padding: '10px',
          cursor: 'pointer',
          borderRadius: '3px'
        }}
      >
        TEST CLICK
      </button>
    </div>
  );
};

export default TestButton;