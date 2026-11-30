'use client';

import { useEffect, useState } from 'react';
import { Heart, ShieldCheck, Crown, X, Lock, CheckCircle2, Flame, Mic, Calendar } from 'lucide-react';
import dynamic from 'next/dynamic';

const PayPalCheckout = dynamic(
    () => import('@/components/PayPalCheckout').then(m => m.PayPalCheckout),
    { ssr: false }
);

const CHARITY_CAMPAIGNS = [
    {
        id: 'parish-meals',
        title: 'Meals for Parish Families & Orphanages',
        raised: 1420,
        goal: 2500,
        desc: 'Provide warm meals and basic groceries for struggling Catholic families and children in mission parishes.',
        amounts: [10, 25, 50],
    },
    {
        id: 'rural-priests',
        title: 'Support Rural Priests & Seminarians',
        raised: 1890,
        goal: 3000,
        desc: 'Support pastoral travel, liturgical vestments, and formation for priests serving remote communities.',
        amounts: [15, 35, 75],
    },
    {
        id: 'hospital-rosaries',
        title: 'Free Rosaries & Bibles for Hospitals & Prisons',
        raised: 960,
        goal: 1500,
        desc: 'Place blessed Rosaries and Catholic Bibles into the hands of the sick, elderly, and incarcerated.',
        amounts: [15, 30, 60],
    },
    {
        id: 'christmas-mercy',
        title: 'Christmas Works of Mercy Drive',
        raised: 780,
        goal: 2000,
        desc: 'Provide a Christmas Eve family meal ($15), child’s gift & Bible ($25), or winter coat & blanket ($30).',
        amounts: [15, 25, 30],
    },
];

const GUARDIAN_TIERS = [
    { id: 'guardian-5', label: 'Candle Guardian', amount: 5, desc: 'Helps keep daily prayers & readings free worldwide.' },
    { id: 'guardian-10', label: 'Rosary Guardian', amount: 10, desc: 'Supports audio devotions & global prayer wall hosting.' },
    { id: 'guardian-25', label: 'Sanctuary Patron', amount: 25, desc: 'Sustains all 14 global languages & parish tools.' },
];

export default function CharityMissionsPage() {
    const [activeTitle, setActiveTitle] = useState<string | null>(null);
    const [amount, setAmount] = useState(25);
    const [donorName, setDonorName] = useState('');
    const [donorCity, setDonorCity] = useState('');
    const [donorCountry, setDonorCountry] = useState('');
    const [step, setStep] = useState<'form' | 'pay' | 'done'>('form');
    const [liveTotals, setLiveTotals] = useState<Record<string, number>>({});

    useEffect(() => {
        fetch('/api/offerings/record')
            .then(r => (r.ok ? r.json() : null))
            .then(data => {
                if (data?.charityTotals) setLiveTotals(data.charityTotals);
            })
            .catch(() => {});
    }, []);

    const openGift = (title: string, defaultAmt: number) => {
        setActiveTitle(title);
        setAmount(defaultAmt);
        setStep('form');
    };

    return (
        <div className="min-h-screen bg-[#120E0A] text-[#FAF6EE] py-14 px-4">
            <div className="container mx-auto max-w-6xl space-y-14">
                {/* Header */}
                <div className="text-center space-y-3 max-w-3xl mx-auto">
                    <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 text-xs font-bold uppercase tracking-widest">
                        <ShieldCheck className="w-3.5 h-3.5" /> Works of Mercy &amp; Stewardship
                    </span>
                    <h1 className="font-display text-3xl sm:text-5xl font-bold">Catholic Charity &amp; Sanctuary Guardians</h1>
                    <p className="font-serif italic text-[#CFC5B4]">
                        Every prayer on MyPrayerTower remains free. Join our voluntary works of mercy or become a Sanctuary Guardian.
                    </p>
                </div>

                {/* Charity Campaigns */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {CHARITY_CAMPAIGNS.map(c => {
                        const raised = c.raised + (liveTotals[c.title] || 0);
                        const pct = Math.min(100, Math.round((raised / c.goal) * 100));
                        return (
                            <div key={c.id} className="rounded-3xl bg-[#18120D] border border-gold-500/30 p-6 flex flex-col justify-between space-y-5">
                                <div className="space-y-3">
                                    <h2 className="font-display text-xl font-bold text-[#FAF6EE]">{c.title}</h2>
                                    <p className="text-xs text-[#CFC5B4] leading-relaxed">{c.desc}</p>
                                    <div className="space-y-1.5 pt-1">
                                        <div className="flex justify-between text-[11px] font-bold text-gold-300">
                                            <span>${raised.toLocaleString()} raised</span>
                                            <span>Goal: ${c.goal.toLocaleString()}</span>
                                        </div>
                                        <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                                            <div className="h-full bg-gradient-to-r from-[#E8CA68] to-[#D4AF37]" style={{ width: `${pct}%` }} />
                                        </div>
                                    </div>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {c.amounts.map(amt => (
                                        <button
                                            key={amt}
                                            type="button"
                                            onClick={() => openGift(c.title, amt)}
                                            className="flex-1 py-2.5 rounded-xl bg-gold-500/15 hover:bg-gold-500 text-gold-200 hover:text-[#120E0A] border border-gold-500/35 text-xs font-extrabold transition-all"
                                        >
                                            Give ${amt}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Monthly Sanctuary Guardians */}
                <div className="rounded-3xl bg-gradient-to-br from-[#0A101E] via-[#131C33] to-[#0A101E] border-2 border-gold-400/45 p-8 space-y-6">
                    <div className="text-center space-y-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-gold-300">
                            <Crown className="w-4 h-4" /> Voluntary Patronage
                        </span>
                        <h2 className="font-display text-2xl sm:text-3xl font-bold">Become a Sanctuary Guardian</h2>
                        <p className="text-xs sm:text-sm text-[#CFC5B4] max-w-xl mx-auto">
                            Help keep all prayers, candles, and 14 languages free for pilgrims worldwide.
                        </p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {GUARDIAN_TIERS.map(t => (
                            <div key={t.id} className="rounded-2xl bg-[#090E18]/80 border border-gold-500/25 p-5 flex flex-col justify-between space-y-4">
                                <div>
                                    <h3 className="font-display text-lg font-bold text-gold-300">{t.label}</h3>
                                    <div className="text-2xl font-mono font-black text-white mt-1">${t.amount}<span className="text-xs font-normal text-[#CFC5B4]"> / month</span></div>
                                    <p className="text-xs text-[#CFC5B4] mt-2">{t.desc}</p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => openGift(`Sanctuary Guardian: ${t.label}`, t.amount)}
                                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#E8CA68] to-[#D4AF37] text-[#090E18] font-extrabold text-xs"
                                >
                                    Support as {t.label}
                                </button>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Chapel Lamps, Day of Prayer & Sacred Audio Patronage */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="rounded-3xl bg-[#18120D] border border-gold-500/30 p-6 flex flex-col justify-between space-y-4">
                        <div className="space-y-2">
                            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
                                <Flame className="w-4 h-4" /> Chapel &amp; Shrine Lamps
                            </div>
                            <h3 className="font-display text-xl font-bold">Sponsor a Mission Chapel Lamp</h3>
                            <p className="text-xs text-[#CFC5B4] leading-relaxed">
                                Fund the physical Sanctuary Lamp or Sunday Altar Flowers at a partner mission chapel. Includes a digital certificate.
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <button type="button" onClick={() => openGift('Chapel Sanctuary Lamp (1 Week)', 25)} className="flex-1 py-2.5 rounded-xl bg-gold-500/15 hover:bg-gold-500 text-gold-200 hover:text-[#120E0A] border border-gold-500/35 text-xs font-extrabold transition-all">1 Wk $25</button>
                            <button type="button" onClick={() => openGift('Chapel Altar Flowers', 40)} className="flex-1 py-2.5 rounded-xl bg-gold-500/15 hover:bg-gold-500 text-gold-200 hover:text-[#120E0A] border border-gold-500/35 text-xs font-extrabold transition-all">Flowers $40</button>
                            <button type="button" onClick={() => openGift('Chapel Sanctuary Lamp (1 Month)', 75)} className="flex-1 py-2.5 rounded-xl bg-gold-500/15 hover:bg-gold-500 text-gold-200 hover:text-[#120E0A] border border-gold-500/35 text-xs font-extrabold transition-all">1 Mo $75</button>
                        </div>
                    </div>

                    <div className="rounded-3xl bg-[#18120D] border border-gold-500/30 p-6 flex flex-col justify-between space-y-4">
                        <div className="space-y-2">
                            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gold-300">
                                <Calendar className="w-4 h-4" /> Global Ticker Dedication
                            </div>
                            <h3 className="font-display text-xl font-bold">Sponsor a Day of Prayer</h3>
                            <p className="text-xs text-[#CFC5B4] leading-relaxed">
                                Dedicate an entire day of global prayers on MyPrayerTower for a feast day, family anniversary, or loved one&apos;s memory.
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => openGift('Day of Sanctuary Prayer Sponsorship', 150)}
                            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#E8CA68] to-[#D4AF37] text-[#120E0A] font-extrabold text-xs"
                        >
                            Sponsor Full Day — $150
                        </button>
                    </div>

                    <div className="rounded-3xl bg-[#18120D] border border-gold-500/30 p-6 flex flex-col justify-between space-y-4">
                        <div className="space-y-2">
                            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300">
                                <Mic className="w-4 h-4" /> Sacred Audio Patronage
                            </div>
                            <h3 className="font-display text-xl font-bold">Sponsor an Audio Devotion</h3>
                            <p className="text-xs text-[#CFC5B4] leading-relaxed">
                                Underwrite a new Latin or English Litany, Chaplet, or Novena recording with a gentle dedication credit.
                            </p>
                        </div>
                        <div className="flex gap-2">
                            <button type="button" onClick={() => openGift('Audio Devotion Patronage (Litany)', 50)} className="flex-1 py-2.5 rounded-xl bg-gold-500/15 hover:bg-gold-500 text-gold-200 hover:text-[#120E0A] border border-gold-500/35 text-xs font-extrabold transition-all">Litany $50</button>
                            <button type="button" onClick={() => openGift('Audio Devotion Patronage (Full Novena)', 150)} className="flex-1 py-2.5 rounded-xl bg-gold-500/15 hover:bg-gold-500 text-gold-200 hover:text-[#120E0A] border border-gold-500/35 text-xs font-extrabold transition-all">Novena $150</button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal */}
            {activeTitle && (
                <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
                    <div className="w-full max-w-md rounded-3xl bg-[#18120D] border-2 border-gold-500/40 p-6 space-y-4 relative">
                        <button type="button" onClick={() => setActiveTitle(null)} className="absolute top-4 right-4 p-2 rounded-full bg-white/10 text-white/70">
                            <X className="w-4 h-4" />
                        </button>
                        {step === 'form' && (
                            <div className="space-y-3">
                                <h3 className="font-display text-xl font-bold text-gold-300">{activeTitle}</h3>
                                <p className="text-xs text-[#CFC5B4]">Offering: <strong className="text-white">${amount}.00 USD</strong></p>
                                <input type="text" placeholder="Your Name / Family Name *" value={donorName} onChange={e => setDonorName(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-[#120E0A] border border-gold-500/30 text-sm text-white" />
                                <div className="grid grid-cols-2 gap-2">
                                    <input type="text" placeholder="City (optional)" value={donorCity} onChange={e => setDonorCity(e.target.value)} className="px-3.5 py-2.5 rounded-xl bg-[#120E0A] border border-gold-500/30 text-sm text-white" />
                                    <input type="text" placeholder="Country" value={donorCountry} onChange={e => setDonorCountry(e.target.value)} className="px-3.5 py-2.5 rounded-xl bg-[#120E0A] border border-gold-500/30 text-sm text-white" />
                                </div>
                                <button
                                    type="button"
                                    disabled={!donorName.trim()}
                                    onClick={() => {
                                        fetch('/api/offerings/record', {
                                            method: 'POST',
                                            headers: { 'Content-Type': 'application/json' },
                                            body: JSON.stringify({
                                                status: 'ATTEMPTED',
                                                category: 'charity',
                                                title: activeTitle,
                                                amountUsd: amount,
                                                donor: donorName.trim(),
                                                city: donorCity.trim() || undefined,
                                                country: donorCountry.trim() || undefined,
                                                pageUrl: '/charity',
                                            }),
                                        }).catch(() => {});
                                        setStep('pay');
                                    }}
                                    className="w-full py-3 rounded-xl bg-gradient-to-r from-[#E8CA68] to-[#D4AF37] text-[#120E0A] font-extrabold text-sm disabled:opacity-50"
                                >
                                    Proceed to Offering — ${amount}
                                </button>
                            </div>
                        )}
                        {step === 'pay' && (
                            <div className="space-y-4">
                                <div className="text-center">
                                    <Lock className="w-7 h-7 text-gold-300 mx-auto mb-1" />
                                    <h4 className="font-display text-lg font-bold">{activeTitle}</h4>
                                </div>
                                <PayPalCheckout
                                    amount={amount * 100}
                                    description={`${activeTitle} (${[donorName, donorCity, donorCountry].filter(Boolean).join(', ')})`}
                                    onSuccess={() => {
                                        fetch('/api/offerings/record', {
                                            method: 'POST',
                                            headers: { 'Content-Type': 'application/json' },
                                            body: JSON.stringify({
                                                category: 'charity',
                                                title: activeTitle,
                                                amountUsd: amount,
                                                donor: [donorName, [donorCity, donorCountry].filter(Boolean).join(', ')].filter(Boolean).join(' (') + (donorCity || donorCountry ? ')' : ''),
                                            }),
                                        }).catch(() => {});
                                        setStep('done');
                                    }}
                                    onError={() => alert('Payment could not be completed.')}
                                />
                            </div>
                        )}
                        {step === 'done' && (
                            <div className="text-center py-4 space-y-3">
                                <CheckCircle2 className="w-10 h-10 text-emerald-300 mx-auto" />
                                <h4 className="font-display text-xl font-bold">God Bless Your Generosity!</h4>
                                <p className="text-xs text-[#CFC5B4]">Your gift for {activeTitle} has been received with gratitude.</p>
                                <button type="button" onClick={() => setActiveTitle(null)} className="px-6 py-2.5 rounded-full bg-gold-500 text-[#120E0A] font-bold text-xs">Done</button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
