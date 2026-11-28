import React from 'react';

export default function StatsStrip() {
  const stats = [
    { number: '12', unit: '+', label: 'Years of Practice' },
    { number: '140', unit: '+', label: 'Delivered Spaces' },
    { number: '96', unit: '%', label: 'On-Time Handover' },
    { number: '18', unit: '+', label: 'Cities Across India' },
  ];

  const marqueeItems = [
    'Architecture',
    'Interior Design',
    'Turnkey Execution',
    '3D Visualization',
    'Bespoke Furniture',
    'Itemized BOQ',
    'Modular Living',
    '100% Quality Assurance',
  ];

  return (
    <>
      {/* ─── STATS STRIP ─── */}
      <section id="stats" className="stats-section">
        <div className="stats-container">
          <div className="stats-grid">
            {stats.map((item, idx) => (
              <div key={idx} className="stat-item">
                <div className="stat-number-wrap">
                  <span className="stat-number">{item.number}</span>
                  <span className="stat-unit">{item.unit}</span>
                </div>
                <p className="stat-label">{item.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── FULL-WIDTH MARQUEE STRIP ─── */}
      <div className="marquee-strip" aria-hidden="true">
        <div className="marquee-track">
          {[...marqueeItems, ...marqueeItems, ...marqueeItems].map((text, i) => (
            <span key={i}>
              {text} <span className="marquee-sep">—</span>
            </span>
          ))}
        </div>
      </div>
    </>
  );
}
