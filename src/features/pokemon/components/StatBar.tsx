import React from 'react';

const StatBar = ({ label, value }: { label: string; value: number }) => (
    <div className="mb-3">
      <div className="flex justify-between mb-1">
        <span className="text-sm font-medium text-foreground">{label}</span>
        <span className="text-sm font-semibold text-primary">{value}</span>
      </div>
      <div className="w-full bg-secondary/20 rounded-full h-2 overflow-hidden">
        <div
          className="bg-gradient-to-r from-primary to-accent h-full rounded-full transition-all duration-500"
          style={{ width: `${(value / 150) * 100}%` }}
        />
      </div>
    </div>
  );

export default StatBar;
