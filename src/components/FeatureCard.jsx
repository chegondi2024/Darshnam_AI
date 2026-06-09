import React from 'react';

export default function FeatureCard({ title, desc, onClick }) {
  return (
    <div className="p-3 border rounded-lg shadow-sm bg-white min-w-[160px]">
      <div className="font-semibold text-sm mb-1">{title}</div>
      <div className="text-xs text-slate-500 mb-3">{desc}</div>
      <button className="px-2 py-1 bg-indigo-600 text-white rounded text-sm" onClick={onClick}>Run</button>
    </div>
  );
}
