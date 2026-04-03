import React, { useEffect, useState } from 'react';
import { Trophy, Leaf, Droplets, Zap, Trash2 } from 'lucide-react';

interface Stats {
    wet: number;
    dry: number;
    hazardous: number;
    ewaste: number;
    recyclable: number;
}

export const SustainabilityStats: React.FC = () => {
    const [stats, setStats] = useState<Stats>({
        wet: 0,
        dry: 0,
        hazardous: 0,
        ewaste: 0,
        recyclable: 0
    });

    useEffect(() => {
        const saved = localStorage.getItem('waste_stats');
        if (saved) {
            setStats(JSON.parse(saved));
        }
    }, []);

    const total = Object.values(stats).reduce((a, b) => a + b, 0);

    const resetStats = () => {
        if (confirm("Are you sure you want to reset your sustainability stats?")) {
            const initial = { wet: 0, dry: 0, hazardous: 0, ewaste: 0, recyclable: 0 };
            localStorage.setItem('waste_stats', JSON.stringify(initial));
            setStats(initial);
            window.dispatchEvent(new Event('stats_updated'));
        }
    };

    return (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-6">
                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                    <Trophy className="text-amber-500" size={20} />
                    Your Impact
                </h3>
                <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full uppercase tracking-wider">
                        Level {Math.floor(total / 5) + 1}
                    </span>
                    <button 
                        onClick={resetStats}
                        className="p-1 text-slate-300 hover:text-red-500 transition-colors"
                        title="Reset Stats"
                    >
                        <Trash2 size={14} />
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-amber-50 rounded-xl border border-amber-100">
                    <div className="flex items-center gap-2 text-amber-700 mb-1">
                        <Leaf size={14} />
                        <span className="text-xs font-bold uppercase">Wet</span>
                    </div>
                    <p className="text-2xl font-black text-amber-900">{stats.wet}</p>
                </div>
                
                <div className="p-3 bg-blue-50 rounded-xl border border-blue-100">
                    <div className="flex items-center gap-2 text-blue-700 mb-1">
                        <Droplets size={14} />
                        <span className="text-xs font-bold uppercase">Dry</span>
                    </div>
                    <p className="text-2xl font-black text-blue-900">{stats.dry}</p>
                </div>

                <div className="p-3 bg-purple-50 rounded-xl border border-purple-100">
                    <div className="flex items-center gap-2 text-purple-700 mb-1">
                        <Zap size={14} />
                        <span className="text-xs font-bold uppercase">E-Waste</span>
                    </div>
                    <p className="text-2xl font-black text-purple-900">{stats.ewaste}</p>
                </div>

                <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100">
                    <div className="flex items-center gap-2 text-emerald-700 mb-1">
                        <Trash2 size={14} />
                        <span className="text-xs font-bold uppercase">Recycled</span>
                    </div>
                    <p className="text-2xl font-black text-emerald-900">{stats.recyclable}</p>
                </div>
            </div>

            <div className="mt-6 pt-6 border-t border-slate-100">
                <div className="flex justify-between text-sm mb-2">
                    <span className="text-slate-500">Progress to next level</span>
                    <span className="text-slate-800 font-bold">{total % 5} / 5</span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div 
                        className="h-full bg-emerald-500 transition-all duration-500" 
                        style={{ width: `${(total % 5) * 20}%` }}
                    />
                </div>
            </div>
        </div>
    );
};

export const updateStats = (category: string) => {
    const saved = localStorage.getItem('waste_stats');
    const stats = saved ? JSON.parse(saved) : {
        wet: 0,
        dry: 0,
        hazardous: 0,
        ewaste: 0,
        recyclable: 0
    };

    const cat = category.toLowerCase();
    if (cat === 'wet') stats.wet++;
    else if (cat === 'dry') stats.dry++;
    else if (cat === 'hazardous') stats.hazardous++;
    else if (cat === 'e-waste') stats.ewaste++;
    else if (cat === 'recyclable') stats.recyclable++;
    else stats.dry++; // Default to dry if unknown

    localStorage.setItem('waste_stats', JSON.stringify(stats));
    window.dispatchEvent(new Event('stats_updated'));
};