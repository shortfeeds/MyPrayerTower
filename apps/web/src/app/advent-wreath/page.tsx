'use client';

import { useEffect, useState } from 'react';
import { Flame, Sparkles, CheckCircle2 } from 'lucide-react';
import { resolveLiturgicalAutopilot } from '@/lib/liturgy/season-engine';

const WEEKS = [
    {
        week: 1,
        title: 'Week 1 — Hope (Prophet’s Candle)',
        color: 'bg-purple-600',
        ring: 'border-purple-400',
        prayer: 'Lord Jesus, Master of both the light and the darkness, send Your Holy Spirit upon our preparations for Christmas. We who have so much to do seek quiet spaces to hear Your voice each day. Amen.',
    },
    {
        week: 2,
        title: 'Week 2 — Peace (Bethlehem Candle)',
        color: 'bg-purple-600',
        ring: 'border-purple-400',
        prayer: 'O God of peace, prepare our hearts like Bethlehem to welcome Your Son. Calm every anxious thought in our home tonight and make us instruments of Your peace. Amen.',
    },
    {
        week: 3,
        title: 'Week 3 — Joy (Gaudete Shepherd’s Candle)',
        color: 'bg-pink-500',
        ring: 'border-pink-400',
        prayer: 'Rejoice in the Lord always! Fill our family table with the quiet, unshakeable joy of the shepherds who heard the angels sing. Amen.',
    },
    {
        week: 4,
        title: 'Week 4 — Love (Angel’s Candle)',
        color: 'bg-purple-600',
        ring: 'border-purple-400',
        prayer: 'Heavenly Father, You so loved the world that You gave Your only Son. Teach us to love one another selflessly as we await His birth. Amen.',
    },
];

export default function AdventWreathPage() {
    const [litWeeks, setLitWeeks] = useState<number[]>([1]);
    const [selectedWeek, setSelectedWeek] = useState(() => resolveLiturgicalAutopilot().adventWeek || 1);

    useEffect(() => {
        try {
            const raw = JSON.parse(localStorage.getItem('mpt_advent_wreath') || '[1]');
            if (Array.isArray(raw)) setLitWeeks(raw);
        } catch {}
    }, []);

    const lightCandle = (w: number) => {
        setSelectedWeek(w);
        const next = litWeeks.includes(w) ? litWeeks : [...litWeeks, w];
        setLitWeeks(next);
        try {
            localStorage.setItem('mpt_advent_wreath', JSON.stringify(next));
        } catch {}
    };

    const current = WEEKS.find(w => w.week === selectedWeek) || WEEKS[0];

    return (
        <div className="min-h-screen bg-[#120E0A] text-[#FAF6EE] py-14 px-4">
            <div className="container mx-auto max-w-4xl space-y-8">
                <div className="text-center space-y-3">
                    <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-purple-500/20 border border-purple-400/35 text-purple-200 text-xs font-bold uppercase tracking-widest">
                        <Sparkles className="w-3.5 h-3.5" /> Interactive Advent Wreath
                    </span>
                    <h1 className="font-display text-3xl sm:text-5xl font-bold">4 Sundays of Advent</h1>
                    <p className="font-serif italic text-[#CFC5B4]">
                        Light each weekly candle with your family before dinner and pray together as Christmas draws near.
                    </p>
                </div>

                {/* Visual Wreath */}
                <div className="rounded-3xl bg-[#18120D] border-2 border-gold-500/35 p-6 sm:p-10 space-y-8">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        {WEEKS.map(w => {
                            const lit = litWeeks.includes(w.week);
                            return (
                                <button
                                    key={w.week}
                                    type="button"
                                    onClick={() => lightCandle(w.week)}
                                    data-engagement="Light Advent Wreath Candle"
                                    data-category="prayer"
                                    className={`p-5 rounded-2xl border-2 text-center space-y-3 transition-all ${
                                        selectedWeek === w.week
                                            ? `${w.ring} bg-white/5 shadow-xl`
                                            : 'border-white/10 bg-[#120E0A] hover:border-gold-400/40'
                                    }`}
                                >
                                    <div className="flex flex-col items-center">
                                        <Flame className={`w-6 h-6 mb-1 transition-all ${lit ? 'text-amber-300 drop-shadow-[0_0_12px_rgba(251,191,36,0.9)]' : 'text-white/20'}`} />
                                        <div className={`w-8 h-14 rounded-t-md ${w.color} ${lit ? 'opacity-100' : 'opacity-45'}`} />
                                    </div>
                                    <div className="text-xs font-bold text-[#FAF6EE]">Week {w.week}</div>
                                    <div className="text-[11px] text-gold-300 font-semibold">
                                        {lit ? 'Lit ✓' : 'Tap to Light'}
                                    </div>
                                </button>
                            );
                        })}
                    </div>

                    <div className="rounded-2xl bg-[#120E0A] border border-gold-500/25 p-6 space-y-3">
                        <div className="text-xs font-bold uppercase tracking-wider text-gold-300">{current.title}</div>
                        <p className="font-serif italic text-lg leading-relaxed text-[#EADFC8]">
                            &ldquo;{current.prayer}&rdquo;
                        </p>
                        <div className="flex items-center gap-2 text-xs text-emerald-300 font-semibold pt-1">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>{litWeeks.length} of 4 Advent candles lit</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
