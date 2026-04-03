import React from 'react';
import { WasteAnalysis } from '../types';
import { CheckCircle2, AlertTriangle, Leaf, Info, ArrowRight } from 'lucide-react';
import { cn } from '../lib/utils';

interface AnalysisResultProps {
  analysis: WasteAnalysis;
}

const AnalysisResult: React.FC<AnalysisResultProps> = ({ analysis }) => {
   const getCategoryColor = (category: string) => {
    switch (category.toLowerCase()) {
      case 'wet': return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'dry': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'hazardous': return 'bg-red-100 text-red-800 border-red-200';
      case 'e-waste': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'recyclable': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      default: return 'bg-slate-100 text-slate-800 border-slate-200';
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div className={cn(
          "px-4 py-1.5 rounded-full text-sm font-bold border shadow-sm",
          getCategoryColor(analysis.category)
        )}>
          {analysis.category.toUpperCase()}
        </div>
        <div className="text-xs font-medium text-slate-400">
          Confidence: {(analysis.confidence * 100).toFixed(0)}%
        </div>
      </div>

      <div className="grid gap-4">
        <section className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
          <div className="flex items-center gap-2 text-slate-800 font-semibold mb-2">
            <Info size={18} className="text-blue-500" />
            <h3>Reasoning</h3>
          </div>
          <p className="text-slate-600 text-sm leading-relaxed">{analysis.reasoning}</p>
        </section>

        <section className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
          <div className="flex items-center gap-2 text-slate-800 font-semibold mb-2">
            <CheckCircle2 size={18} className="text-emerald-500" />
            <h3>Disposal Method</h3>
          </div>
          <p className="text-slate-600 text-sm leading-relaxed">{analysis.disposalMethod}</p>
        </section>

        <section className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
          <div className="flex items-center gap-2 text-slate-800 font-semibold mb-2">
            <Leaf size={18} className="text-green-500" />
            <h3>Environmental Impact</h3>
          </div>
          <p className="text-slate-600 text-sm leading-relaxed">{analysis.environmentalImpact}</p>
        </section>

        <section className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
          <div className="flex items-center gap-2 text-slate-800 font-semibold mb-3">
            <AlertTriangle size={18} className="text-amber-500" />
            <h3>Action Steps</h3>
          </div>
          <ul className="space-y-2">
            {analysis.actionSteps.map((step, idx) => (
              <li key={idx} className="flex items-start gap-3 text-sm text-slate-600">
                <span className="flex-shrink-0 w-5 h-5 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center text-[10px] font-bold mt-0.5">
                  {idx + 1}
                </span>
                {step}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
};
export default AnalysisResult;