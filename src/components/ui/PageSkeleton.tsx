import React from 'react';

const PageSkeleton: React.FC = () => (
  <div className="animate-pulse space-y-6 p-6">
    {/* KPI row skeleton */}
    <div className="grid grid-cols-4 gap-4">
      {[1,2,3,4].map(i => (
        <div key={i} className="h-24 bg-[var(--card-bg)] rounded-lg" />
      ))}
    </div>
    {/* Chart rows skeleton */}
    <div className="h-96 bg-[var(--card-bg)] rounded-lg" />
    <div className="h-64 bg-[var(--card-bg)] rounded-lg" />
  </div>
);

export default PageSkeleton;