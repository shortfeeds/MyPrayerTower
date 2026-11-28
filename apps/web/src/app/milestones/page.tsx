'use client';

import { useEffect, useState } from 'react';
import { Award, Printer, Sparkles } from 'lucide-react';

const MILESTONES = [
    { id: 'morning-7', title: '7 Mornings with Jesus', desc: 'Began seven days with the Morning Sanctuary Offering.' },
    { id: 'candles-10', title: '10 Candles Lit for Neighbors', desc: 'Carried others’ burdens in prayer before the virtual altar.' },
    { id: 'novena-1', title: 'First 9-Day Novena Completed', desc: 'Persevered through nine days of faithful intercession.' },
    { id: 'mercy-1', title: 'Steward of Mercy', desc: 'Logged a sacrifice or shared almsgiving with mission parishes.' },
];

export default function MilestonesPage() {
    const [unlocked, setUnlocked] = useState<string[]>(['morning-7']);

    useEffect(() => {
        try {
            const raw = JSON.parse(localStorage.getItem('mpt_spiritual_milestones') || '["morning-7"]');
            if (Array.isArray(raw)) setUnlocked(raw);
        } catch {}
    }, []);

    const toggle = (id: string) => {
        const next = unlocked.includes(id) ? unlocked.filter(x => x !== id) : [...unlocked, id];
        setUnlocked(next);
        try {
            localStorage.setItem('mpt_spiritual_milestones', JSON.stringify(next));
        } catch {}
    };

    return (
        <div className="min-h-screen bg-[#120E0A] text-[#FAF6EE] py-14 px-4">
            <div className="container mx-auto max-w-3xl space-y-8">
                <div className="text-center space-y-3">
                    <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-gold-500/15 border border-gold-400/30 text-gold-300 text-xs font-bold uppercase tracking-widest">
                        <Sparkles className="w-3.5 h-3.5" /> Quiet Spiritual Milestones
                    </span>
                    <h1 className="font-display text-3xl sm:text-5xl font-bold">Grace Milestones</h1>
                    <p className="font-serif italic text-[#CFC5B4]">
                        Non-gamified spiritual markers celebrating faithfulness in daily prayer and works of mercy.
                    </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {MILESTONES.map(m => {
                        const active = unlocked.includes(m.id);
                        return (
                            <div key={m.id} className={`rounded-3xl p-6 border space-y-3 ${active ? 'bg-[#18120D] border-gold-400/60' : 'bg-[#14100C] border-white/10 opacity-75'}`}>
                                <Award className={`w-7 h-7 ${active ? 'text-gold-300' : 'text-white/30'}`} />
                                <h2 className="font-display text-lg font-bold">{m.title}</h2>
                                <p className="text-xs text-[#CFC5B4]">{m.desc}</p>
                                <div className="flex items-center justify-between pt-2">
                                    <button
                                        type="button"
                                        onClick={() => toggle(m.id)}
                                        className="text-xs font-bold text-gold-300 underline"
                                    >
                                        {active ? 'Recorded ✓' : 'Mark Completed'}
                                    </button>
                                    {active && (
                                        <button
                                            type="button"
                                            onClick={() => window.print()}
                                            className="px-3 py-1.5 rounded-lg bg-gold-500/15 text-gold-200 text-[11px] font-bold flex items-center gap-1"
                                        >
                                            <Printer className="w-3.5 h-3.5" /> Print Certificate
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
