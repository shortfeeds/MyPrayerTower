'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Sparkles, Play, Pause, RotateCcw, CheckCircle2, Heart, Lock } from 'lucide-react';
import dynamic from 'next/dynamic';

const PayPalCheckout = dynamic(
    () => import('@/components/PayPalCheckout').then(m => m.PayPalCheckout),
    { ssr: false }
);

const PROMPTS = [
    '"Be still, and know that I am God." — Psalm 46:10',
    '"Come to me, all you who are weary and burdened, and I will give you rest." — Matthew 11:28',
    '"Remain in me, as I also remain in you." — John 15:4',
    '"My Lord and my God!" — John 20:28',
];

export default function AdorationPage() {
    const [minutes, setMinutes] = useState(15);
    const [secondsLeft, setSecondsLeft] = useState(15 * 60);
    const [running, setRunning] = useState(false);
    const [completed, setCompleted] = useState(false);
    const [sponsorOpen, setSponsorOpen] = useState(false);
    const [sponsorIntention, setSponsorIntention] = useState('');
    const [sponsorStep, setSponsorStep] = useState<'form' | 'pay' | 'done'>('form');

    useEffect(() => {
        if (!running) return;
        const id = setInterval(() => {
            setSecondsLeft(prev => {
                if (prev <= 1) {
                    setRunning(false);
                    setCompleted(true);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return () => clearInterval(id);
    }, [running]);

    const selectDuration = (m: number) => {
        setRunning(false);
        setCompleted(false);
        setMinutes(m);
        setSecondsLeft(m * 60);
    };

    const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
    const ss = String(secondsLeft % 60).padStart(2, '0');
    const promptIdx = Math.floor(((minutes * 60 - secondsLeft) / 600)) % PROMPTS.length;

    return (
        <div className="min-h-screen bg-[#080B14] text-[#FAF6EE] py-14 px-4 flex items-center justify-center">
            <div className="container mx-auto max-w-2xl text-center space-y-8">
                <div className="space-y-3">
                    <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-gold-500/15 border border-gold-400/35 text-gold-300 text-xs font-bold uppercase tracking-widest">
                        <Sparkles className="w-3.5 h-3.5" /> Eucharistic Adoration
                    </span>
                    <h1 className="font-display text-3xl sm:text-5xl font-bold">Spend an Hour With Jesus</h1>
                    <p className="font-serif italic text-[#CFC5B4]">
                        Silent candlelit adoration with gentle Scriptural prompts and closing Divine Praises.
                    </p>
                </div>

                {/* Radiant Monstrance Glow Card */}
                <div className="rounded-3xl bg-gradient-to-b from-[#131A2E] to-[#0B101D] border-2 border-gold-400/50 p-8 sm:p-12 space-y-6 shadow-[0_0_80px_rgba(212,175,55,0.18)]">
                    <div className="w-20 h-20 rounded-full mx-auto bg-gradient-to-br from-amber-300 via-gold-400 to-amber-600 flex items-center justify-center text-[#090E18] font-black text-3xl shadow-[0_0_45px_rgba(251,191,36,0.65)]">
                        ✠
                    </div>

                    <div className="text-5xl sm:text-6xl font-mono font-black text-gold-300 tracking-wider">
                        {mm}:{ss}
                    </div>

                    <p className="font-serif italic text-lg text-[#EADFC8] max-w-md mx-auto">
                        {PROMPTS[promptIdx]}
                    </p>

                    <div className="flex flex-wrap justify-center gap-2">
                        {[15, 30, 60].map(m => (
                            <button
                                key={m}
                                type="button"
                                onClick={() => selectDuration(m)}
                                className={`px-4 py-1.5 rounded-full text-xs font-bold border transition-all ${
                                    minutes === m
                                        ? 'bg-gold-500 text-[#090E18] border-gold-400'
                                        : 'bg-white/5 text-[#CFC5B4] border-white/15'
                                }`}
                            >
                                {m === 60 ? 'Holy Hour (60m)' : `${m} min`}
                            </button>
                        ))}
                    </div>

                    <div className="flex justify-center gap-3 pt-2">
                        <button
                            type="button"
                            onClick={() => setRunning(r => !r)}
                            data-engagement="Eucharistic Adoration"
                            data-category="prayer"
                            className="px-7 py-3 rounded-full bg-gradient-to-r from-[#E8CA68] to-[#D4AF37] text-[#090E18] font-extrabold text-sm flex items-center gap-2"
                        >
                            {running ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                            <span>{running ? 'Pause Adoration' : 'Begin Adoration'}</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => selectDuration(minutes)}
                            className="p-3 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-white"
                            aria-label="Reset timer"
                        >
                            <RotateCcw className="w-4 h-4" />
                        </button>
                    </div>

                    {completed && (
                        <div className="pt-4 border-t border-gold-500/20 text-emerald-300 text-xs font-semibold flex items-center justify-center gap-2">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Blessed be Jesus in the Most Holy Sacrament of the Altar. Amen.</span>
                        </div>
                    )}

                    {/* Sponsor This Holy Hour ($10) */}
                    <div className="pt-4 border-t border-gold-500/20 space-y-3">
                        <button
                            type="button"
                            onClick={() => { setSponsorOpen(o => !o); setSponsorStep('form'); }}
                            className="px-5 py-2 rounded-full bg-gold-500/15 hover:bg-gold-500 text-gold-200 hover:text-[#090E18] border border-gold-500/35 text-xs font-bold inline-flex items-center gap-1.5 transition-all"
                        >
                            <Heart className="w-3.5 h-3.5" /> Sponsor This Holy Hour for Vocations — $10
                        </button>

                        {sponsorOpen && sponsorStep === 'form' && (
                            <div className="max-w-md mx-auto p-4 rounded-2xl bg-[#0B101D] border border-gold-500/30 space-y-2.5 text-left">
                                <input
                                    type="text"
                                    placeholder="Dedicate Holy Hour for (Name / Intention) *"
                                    value={sponsorIntention}
                                    onChange={e => setSponsorIntention(e.target.value)}
                                    className="w-full px-3.5 py-2 rounded-xl bg-[#131A2E] border border-gold-500/30 text-xs text-white"
                                />
                                <button
                                    type="button"
                                    disabled={!sponsorIntention.trim()}
                                    onClick={() => setSponsorStep('pay')}
                                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#E8CA68] to-[#D4AF37] text-[#090E18] font-extrabold text-xs disabled:opacity-50"
                                >
                                    Dedicate Holy Hour — $10
                                </button>
                            </div>
                        )}
                        {sponsorOpen && sponsorStep === 'pay' && (
                            <div className="max-w-md mx-auto p-4 rounded-2xl bg-[#0B101D] border border-gold-500/30 space-y-2">
                                <div className="flex items-center justify-center gap-1.5 text-xs text-gold-300 font-bold">
                                    <Lock className="w-3.5 h-3.5" /> Holy Hour for {sponsorIntention}
                                </div>
                                <PayPalCheckout
                                    amount={1000}
                                    description={`Holy Hour Adoration Sponsorship: ${sponsorIntention}`}
                                    onSuccess={() => {
                                        fetch('/api/offerings/record', {
                                            method: 'POST',
                                            headers: { 'Content-Type': 'application/json' },
                                            body: JSON.stringify({
                                                category: 'adoration',
                                                title: 'Sponsor a Holy Hour for Vocations',
                                                amountUsd: 10,
                                                donor: sponsorIntention,
                                            }),
                                        }).catch(() => {});
                                        setSponsorStep('done');
                                    }}
                                    onError={() => alert('Payment failed.')}
                                />
                            </div>
                        )}
                        {sponsorOpen && sponsorStep === 'done' && (
                            <div className="text-xs text-emerald-300 font-semibold">
                                Thank you! Your Holy Hour dedication supports global Adoration &amp; Seminarian Vocations.
                            </div>
                        )}
                    </div>
                </div>

                {/* Featured Retreats & Shrines */}
                <div className="rounded-2xl bg-[#131A2E]/70 border border-gold-500/20 p-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-left">
                    <div>
                        <div className="text-[10px] font-bold uppercase tracking-widest text-gold-400">Featured Catholic Retreats &amp; Shrines</div>
                        <div className="text-xs text-[#CFC5B4] mt-0.5">Are you a monastery, retreat house, or pilgrimage shrine? Spotlight your sanctuary to pilgrims.</div>
                    </div>
                    <Link href="/for-churches/featured" className="shrink-0 px-4 py-2 rounded-full bg-white/10 hover:bg-gold-500 hover:text-[#090E18] text-xs font-bold text-gold-200 transition-all">
                        Feature Your Retreat →
                    </Link>
                </div>
            </div>
        </div>
    );
}
