'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { BookOpen, Sparkles, Heart, Clock, CheckCircle2, Play, Pause } from 'lucide-react';
import { VoiceModeSelector } from '@/components/audio/VoiceModeSelector';

const STEPS = [
    {
        id: 'lectio',
        title: '1. Lectio (Read)',
        subtitle: 'Read the Sacred Scripture slowly and attentively.',
        prompt: '"Be still, and know that I am God." — Psalm 46:10\n\n"Do not be afraid; only have faith." — Mark 5:36\n\nRead this passage three times, noticing a single word or phrase that gently speaks to your heart today.',
    },
    {
        id: 'meditatio',
        title: '2. Meditatio (Meditate)',
        subtitle: 'Ponder why this word is speaking to your life right now.',
        prompt: 'What is Jesus inviting you to trust Him with today? Repeat the phrase quietly in your heart as you breathe calmly.',
    },
    {
        id: 'oratio',
        title: '3. Oratio (Pray)',
        subtitle: 'Respond to God honestly from your heart.',
        prompt: 'Speak to Jesus as a friend. Offer your gratitude, your worries, and the people you carry in your heart today.',
    },
    {
        id: 'contemplatio',
        title: '4. Contemplatio (Rest in God)',
        subtitle: 'Rest silently in God’s loving presence.',
        prompt: 'Set aside words for a few moments of quiet adoration. Simply remain before the Lord in peace.',
    },
];

export default function LectioDivinaPage() {
    const [stepIdx, setStepIdx] = useState(0);
    const [secondsLeft, setSecondsLeft] = useState(180);
    const [timerRunning, setTimerRunning] = useState(false);
    const [amenSealed, setAmenSealed] = useState(false);

    useEffect(() => {
        if (!timerRunning) return;
        const id = setInterval(() => {
            setSecondsLeft(s => (s > 0 ? s - 1 : 0));
        }, 1000);
        return () => clearInterval(id);
    }, [timerRunning]);

    const current = STEPS[stepIdx];
    const mins = Math.floor(secondsLeft / 60);
    const secs = String(secondsLeft % 60).padStart(2, '0');

    return (
        <div className="min-h-screen bg-[#120E0A] text-[#FAF6EE] py-14 px-4">
            <div className="container mx-auto max-w-3xl space-y-8">
                <div className="text-center space-y-3">
                    <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-gold-500/15 border border-gold-400/30 text-gold-300 text-xs font-bold uppercase tracking-widest">
                        <BookOpen className="w-3.5 h-3.5" /> Guided Lectio Divina
                    </span>
                    <h1 className="font-display text-3xl sm:text-5xl font-bold">4-Step Sacred Scripture Prayer</h1>
                    <p className="font-serif italic text-[#CFC5B4]">
                        An ancient Benedictine rhythm of reading, meditating, praying, and resting in God.
                    </p>
                    <div className="pt-2">
                        <VoiceModeSelector />
                    </div>
                </div>

                {/* Step Selector */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {STEPS.map((s, idx) => (
                        <button
                            key={s.id}
                            type="button"
                            onClick={() => setStepIdx(idx)}
                            className={`p-3 rounded-2xl border text-left text-xs font-bold transition-all ${
                                idx === stepIdx
                                    ? 'bg-gold-500 text-[#120E0A] border-gold-400 shadow-lg'
                                    : 'bg-[#18120D] text-[#CFC5B4] border-gold-500/20 hover:border-gold-400/50'
                            }`}
                        >
                            {s.title}
                        </button>
                    ))}
                </div>

                {/* Active Card */}
                <div className="rounded-3xl bg-[#18120D] border-2 border-gold-500/35 p-6 sm:p-10 space-y-6 shadow-2xl">
                    <div>
                        <h2 className="font-display text-2xl font-bold text-gold-300">{current.title}</h2>
                        <p className="text-sm text-[#CFC5B4] mt-1">{current.subtitle}</p>
                    </div>

                    <div className="p-5 rounded-2xl bg-[#120E0A] border border-gold-500/20 font-serif italic text-lg leading-relaxed whitespace-pre-line text-[#FAF6EE]">
                        {current.prompt}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                        <div className="flex items-center gap-3">
                            <button
                                type="button"
                                onClick={() => setTimerRunning(r => !r)}
                                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-gold-500/30 text-xs font-bold flex items-center gap-2"
                            >
                                {timerRunning ? <Pause className="w-4 h-4 text-gold-300" /> : <Play className="w-4 h-4 text-gold-300" />}
                                <span>Silent Timer: {mins}:{secs}</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => { setTimerRunning(false); setSecondsLeft(180); }}
                                className="text-xs text-[#CFC5B4] hover:text-white flex items-center gap-1"
                            >
                                <Clock className="w-3.5 h-3.5" /> Reset
                            </button>
                        </div>

                        <div className="flex items-center gap-2">
                            {stepIdx < STEPS.length - 1 ? (
                                <button
                                    type="button"
                                    onClick={() => setStepIdx(i => i + 1)}
                                    className="px-6 py-2.5 rounded-full bg-gradient-to-r from-[#E8CA68] to-[#D4AF37] text-[#120E0A] font-extrabold text-xs"
                                >
                                    Next Step →
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    onClick={() => setAmenSealed(true)}
                                    data-engagement="Say Amen & Seal Prayer"
                                    data-category="amen"
                                    className="px-6 py-2.5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-extrabold text-xs flex items-center gap-2"
                                >
                                    {amenSealed ? <CheckCircle2 className="w-4 h-4" /> : <Heart className="w-4 h-4" />}
                                    <span>{amenSealed ? 'Lectio Sealed — Amen' : 'Complete & Say Amen'}</span>
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {/* Featured Retreats & Shrines */}
                <div className="rounded-2xl bg-[#18120D] border border-gold-500/25 p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <div>
                        <div className="text-[10px] font-bold uppercase tracking-widest text-gold-400">Featured Catholic Retreats &amp; Monasteries</div>
                        <div className="text-xs text-[#CFC5B4] mt-0.5">Invite faithful readers to silent Scripture retreats, shrines, and pilgrimages.</div>
                    </div>
                    <Link href="/for-churches/featured" className="shrink-0 px-4 py-2 rounded-full bg-gold-500/15 hover:bg-gold-500 text-gold-200 hover:text-[#120E0A] border border-gold-500/30 text-xs font-bold transition-all">
                        List Your Retreat →
                    </Link>
                </div>
            </div>
        </div>
    );
}
