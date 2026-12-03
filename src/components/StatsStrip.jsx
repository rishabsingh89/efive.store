import React from 'react';

export default function StatsStrip() {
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
    /* ─── FULL-WIDTH MARQUEE STRIP ─── */
    <div className="marquee-strip" aria-hidden="true">
      <div className="marquee-track">
        {[...marqueeItems, ...marqueeItems, ...marqueeItems].map((text, i) => (
          <span key={i}>
            {text} <span className="marquee-sep">—</span>
          </span>
        ))}
      </div>
    </div>
  );
}
