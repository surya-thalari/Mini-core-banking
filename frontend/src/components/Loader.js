import React from 'react';

function Loader({ fullPage = false }) {
  if (fullPage) {
    return (
      <div style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(255,255,255,0.85)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
      }}>
        <div className="loader" />
      </div>
    );
  }

  return (
    <div className="loader-overlay">
      <div className="loader" />
    </div>
  );
}

export default Loader;
