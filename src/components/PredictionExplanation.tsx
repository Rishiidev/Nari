import React from 'react';
import { CycleEntry } from '../lib/db';
import { getPrediction } from '../features/predictions/prediction';
import { cn } from '../lib/utils';

interface Props {
  entries: CycleEntry[];
}

export const PredictionExplanation: React.FC<Props> = ({ entries }) => {
  const prediction = getPrediction(entries);
  
  if (!prediction || prediction.confidence === 'none') {
    return <div className="p-4 bg-brand-50 rounded-2xl text-brand-500 text-sm">Not enough data for prediction.</div>;
  }

  const cycleLengths = prediction.recentCycleLengths;
  const avgCycleLength = cycleLengths.length > 0 ? cycleLengths.reduce((a, b) => a + b, 0) / cycleLengths.length : 0;
  const variability = prediction.variability;

  // Simple visual indicator: 0-10 days range
  const variabilityWidth = Math.min(100, (variability / 10) * 100);

  return (
    <div className="p-5 bg-white rounded-[28px] shadow-sm border border-brand-100">
      <h2 className="text-lg font-serif text-brand-900 mb-4">Why this prediction?</h2>
      
      <div className="space-y-4 text-sm">
        <div>
          <p className="font-medium text-brand-700 mb-1.5">Cycle Variability</p>
          <div className="w-full h-2.5 bg-brand-50 rounded-full overflow-hidden">
            <div 
              className={cn(
                "h-full rounded-full transition-all duration-500",
                variability <= 3 ? "bg-emerald-400" : variability <= 6 ? "bg-amber-400" : "bg-red-400"
              )}
              style={{ width: `${variabilityWidth}%` }}
            />
          </div>
          <p className="text-xs text-brand-400 mt-1">{variability} days variation</p>
        </div>
        
        {prediction.recentCycleLengths.length > 0 && (
          <p className="text-brand-600"><span className="font-medium text-brand-700">Last cycle lengths:</span> {prediction.recentCycleLengths.join(', ')} days</p>
        )}
        {avgCycleLength > 0 && (
          <p className="text-brand-600"><span className="font-medium text-brand-700">Average cycle length:</span> {avgCycleLength.toFixed(1)} days</p>
        )}
        
        <p className="mt-4 text-brand-500 leading-relaxed">
          This prediction is based on your last {prediction.recentCycleLengths.length} cycles. 
          Your cycle is {prediction.isVariable ? 'variable' : 'regular'}, 
          giving us {prediction.confidence} confidence in this range.
        </p>
      </div>
    </div>
  );
};
