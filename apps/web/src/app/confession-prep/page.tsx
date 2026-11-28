'use client';

import { useEffect, useState } from 'react';
import { Shield, CheckSquare, Square, Calendar, Trash2 } from 'lucide-react';

const EXAMEN_ITEMS = [
    'Have I given God first place in my heart and daily prayer time?',
    'Have I missed Sunday Mass or Holy Days of Obligation through my own fault?',
    'Have I spoken impatiently, harshly, or uncharitably toward my family or coworkers?',
    'Have I held onto anger, resentment, or refused to forgive someone?',
    'Have I been honest, pure in thought and action, and generous to those in need?',
];

export default function ConfessionPrepPage() {
    const [checked, setChecked] = useState<Set<number>>(new Set());
    const [lastConfession, setLastConfession] = useState('');

    useEffect(() => {
        try {
            setLastConfession(localStorage.getItem('mpt_last_confession') || '');
        } catch {}
        // Privacy-first: wipe checklist when leaving the page
        return () => setChecked(new Set());
    }, []);

    const toggle = (idx: number) => {
        setChecked(prev => {
            const next = new Set(prev);
            if (next.has(idx)) next.delete(idx);
            else next.add(idx);
            return next;
        });
    };

    const saveDate = (val: string) => {
        setLastConfession(val);
        try {
            localStorage.setItem('mpt_last_confession', val);
        } catch {}
    };

    const daysSince = lastConfession
        ? Math.max(0, Math.floor((Date.now() - new Date(lastConfession).getTime()) / 86400000))
        : null;

    return (
        <div className="min-h-screen bg-[#120E0A] text-[#FAF6EE] py-14 px-4">
            <div className="container mx-auto max-w-3xl space-y-8">
                <div className="text-center space-y-3">
                    <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-bold uppercase tracking-widest">
                        <Shield className="w-3.5 h-3.5" /> 100% Private • Never Uploaded
                    </span>
                    <h1 className="font-display text-3xl sm:text-5xl font-bold">Examination of Conscience</h1>
                    <p className="font-serif italic text-[#CFC5B4]">
                        Your checklist stays strictly on this screen and clears automatically when you leave.
                    </p>
                </div>

                {/* Monthly Confession Reminder Tracker */}
                <div className="rounded-2xl bg-[#18120D] border border-gold-500/30 p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                        <Calendar className="w-5 h-5 text-gold-300" />
                        <div>
                            <div className="text-sm font-bold">Last Confession Date</div>
                            <div className="text-xs text-[#CFC5B4]">
                                {daysSince !== null
                                    ? `${daysSince} day${daysSince === 1 ? '' : 's'} ago${daysSince >= 30 ? ' — Consider scheduling Confession soon' : ''}`
                                    : 'Set your last Confession date for a gentle monthly reminder'}
                            </div>
                        </div>
                    </div>
                    <input
                        type="date"
                        value={lastConfession}
                        onChange={e => saveDate(e.target.value)}
                        className="px-3.5 py-2 rounded-xl bg-[#120E0A] border border-gold-500/30 text-xs text-white"
                    />
                </div>

                <div className="rounded-3xl bg-[#18120D] border border-gold-500/25 p-6 space-y-3">
                    {EXAMEN_ITEMS.map((item, idx) => {
                        const isChecked = checked.has(idx);
                        return (
                            <button
                                key={idx}
                                type="button"
                                onClick={() => toggle(idx)}
                                className="w-full text-left p-4 rounded-2xl bg-[#120E0A] border border-white/10 hover:border-gold-400/40 flex items-start gap-3 transition-all"
                            >
                                {isChecked ? (
                                    <CheckSquare className="w-5 h-5 text-gold-300 shrink-0 mt-0.5" />
                                ) : (
                                    <Square className="w-5 h-5 text-white/40 shrink-0 mt-0.5" />
                                )}
                                <span className="text-sm text-[#FAF6EE] leading-relaxed">{item}</span>
                            </button>
                        );
                    })}

                    <div className="pt-3 flex justify-end">
                        <button
                            type="button"
                            onClick={() => setChecked(new Set())}
                            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold flex items-center gap-1.5"
                        >
                            <Trash2 className="w-3.5 h-3.5 text-rose-300" /> Clear Private Checklist
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
