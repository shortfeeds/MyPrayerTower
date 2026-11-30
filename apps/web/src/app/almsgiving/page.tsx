'use client';

import { useEffect, useState } from 'react';
import { HeartHandshake, Plus, Trash2, Lock, CheckCircle2, Sparkles } from 'lucide-react';
import dynamic from 'next/dynamic';

const PayPalCheckout = dynamic(
    () => import('@/components/PayPalCheckout').then(m => m.PayPalCheckout),
    { ssr: false }
);

interface SacrificeEntry {
    id: string;
    label: string;
    amount: number;
    date: string;
}

const PRESETS = [
    { label: 'Skipped Coffee / Treat', amount: 4 },
    { label: 'Simple Fasting Meal', amount: 10 },
    { label: 'Skipped Entertainment', amount: 15 },
    { label: 'Daily Almsgiving Act', amount: 5 },
];

const MISSIONS = [
    'Meals for Parish Families & Orphanages',
    'Support Rural Priests & Seminarians',
    'Free Rosaries & Bibles for Hospitals & Prisons',
];

export default function AlmsgivingJarPage() {
    const [entries, setEntries] = useState<SacrificeEntry[]>([]);
    const [label, setLabel] = useState('');
    const [amount, setAmount] = useState('5');
    const [mission, setMission] = useState(MISSIONS[0]);
    const [donorName, setDonorName] = useState('');
    const [donorCity, setDonorCity] = useState('');
    const [donorCountry, setDonorCountry] = useState('');
    const [step, setStep] = useState<'jar' | 'pay' | 'done'>('jar');

    useEffect(() => {
        try {
            const raw = JSON.parse(localStorage.getItem('mpt_almsgiving_jar') || '[]');
            if (Array.isArray(raw)) setEntries(raw);
        } catch {}
    }, []);

    const saveEntries = (next: SacrificeEntry[]) => {
        setEntries(next);
        try {
            localStorage.setItem('mpt_almsgiving_jar', JSON.stringify(next));
        } catch {}
    };

    const addSacrifice = (customLabel?: string, customAmt?: number) => {
        const l = (customLabel || label).trim();
        const a = customAmt ?? Number(amount);
        if (!l || !Number.isFinite(a) || a <= 0) return;
        const next: SacrificeEntry[] = [
            { id: `sac_${Date.now()}`, label: l, amount: a, date: new Date().toLocaleDateString() },
            ...entries,
        ];
        saveEntries(next);
        if (!customLabel) setLabel('');
    };

    const total = entries.reduce((sum, e) => sum + e.amount, 0);

    return (
        <div className="min-h-screen bg-[#120E0A] text-[#FAF6EE] py-14 px-4">
            <div className="container mx-auto max-w-3xl space-y-8">
                <div className="text-center space-y-3">
                    <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-gold-500/15 border border-gold-400/30 text-gold-300 text-xs font-bold uppercase tracking-widest">
                        <HeartHandshake className="w-3.5 h-3.5" /> Lent &amp; Advent Works of Mercy
                    </span>
                    <h1 className="font-display text-3xl sm:text-5xl font-bold">Almsgiving Sacrifice Jar</h1>
                    <p className="font-serif italic text-[#CFC5B4]">
                        Log your daily fasting &amp; small sacrifices, then give your accumulated jar in one tap to Catholic missions.
                    </p>
                </div>

                {/* Jar Summary Card */}
                <div className="rounded-3xl bg-gradient-to-br from-[#0A101E] via-[#131C33] to-[#0A101E] border-2 border-gold-400/50 p-7 text-center space-y-4">
                    <div className="text-xs font-bold uppercase tracking-[0.2em] text-gold-300">Current Jar Balance</div>
                    <div className="text-5xl font-mono font-black text-white">${total.toFixed(2)}</div>
                    <p className="text-xs text-[#CFC5B4]">{entries.length} recorded sacrifice{entries.length === 1 ? '' : 's'}</p>

                    {step === 'jar' && total > 0 && (
                        <div className="max-w-md mx-auto space-y-3 pt-2 text-left">
                            <select
                                value={mission}
                                onChange={e => setMission(e.target.value)}
                                className="w-full px-3.5 py-2.5 rounded-xl bg-[#120E0A] border border-gold-500/30 text-xs text-white"
                            >
                                {MISSIONS.map(m => <option key={m} value={m}>{m}</option>)}
                            </select>
                            <input
                                type="text"
                                placeholder="Your Name *"
                                value={donorName}
                                onChange={e => setDonorName(e.target.value)}
                                className="w-full px-3.5 py-2.5 rounded-xl bg-[#120E0A] border border-gold-500/30 text-xs text-white"
                            />
                            <div className="grid grid-cols-2 gap-2">
                                <input
                                    type="text"
                                    placeholder="City (optional)"
                                    value={donorCity}
                                    onChange={e => setDonorCity(e.target.value)}
                                    className="px-3.5 py-2.5 rounded-xl bg-[#120E0A] border border-gold-500/30 text-xs text-white"
                                />
                                <input
                                    type="text"
                                    placeholder="Country"
                                    value={donorCountry}
                                    onChange={e => setDonorCountry(e.target.value)}
                                    className="px-3.5 py-2.5 rounded-xl bg-[#120E0A] border border-gold-500/30 text-xs text-white"
                                />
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
                                            category: 'almsgiving',
                                            title: `Almsgiving Jar: ${mission}`,
                                            amountUsd: total,
                                            donor: donorName.trim(),
                                            city: donorCity.trim() || undefined,
                                            country: donorCountry.trim() || undefined,
                                            pageUrl: '/almsgiving',
                                        }),
                                    }).catch(() => {});
                                    setStep('pay');
                                }}
                                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#E8CA68] to-[#D4AF37] text-[#120E0A] font-extrabold text-sm disabled:opacity-50"
                            >
                                Empty Jar &amp; Give ${total.toFixed(2)}
                            </button>
                        </div>
                    )}

                    {step === 'pay' && (
                        <div className="max-w-md mx-auto space-y-4 pt-2">
                            <div className="flex items-center justify-center gap-2 text-gold-300 text-xs font-bold">
                                <Lock className="w-4 h-4" /> Giving ${total.toFixed(2)} to {mission}
                            </div>
                            <PayPalCheckout
                                amount={Math.round(total * 100)}
                                description={`Almsgiving Jar (${[donorName, donorCity, donorCountry].filter(Boolean).join(', ')}): ${mission}`}
                                onSuccess={() => {
                                    fetch('/api/offerings/record', {
                                        method: 'POST',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify({
                                            category: 'almsgiving',
                                            title: `Almsgiving Jar: ${mission}`,
                                            amountUsd: total,
                                            donor: [donorName, [donorCity, donorCountry].filter(Boolean).join(', ')].filter(Boolean).join(' (') + (donorCity || donorCountry ? ')' : ''),
                                        }),
                                    }).catch(() => {});
                                    saveEntries([]);
                                    setStep('done');
                                }}
                                onError={() => alert('Payment could not be completed.')}
                            />
                            <button type="button" onClick={() => setStep('jar')} className="text-xs text-[#CFC5B4] underline">
                                Back to Jar
                            </button>
                        </div>
                    )}

                    {step === 'done' && (
                        <div className="py-4 space-y-2">
                            <CheckCircle2 className="w-10 h-10 text-emerald-300 mx-auto" />
                            <div className="font-display text-xl font-bold">Almsgiving Jar Offered!</div>
                            <p className="text-xs text-[#CFC5B4]">May God reward your hidden sacrifices tenfold.</p>
                            <button type="button" onClick={() => setStep('jar')} className="px-5 py-2 rounded-full bg-gold-500 text-[#120E0A] font-bold text-xs">
                                Start New Jar
                            </button>
                        </div>
                    )}
                </div>

                {/* Quick Presets + Custom Add */}
                <div className="rounded-3xl bg-[#18120D] border border-gold-500/30 p-6 space-y-4">
                    <h2 className="font-display text-lg font-bold text-gold-300 flex items-center gap-2">
                        <Sparkles className="w-4 h-4" /> Log a Daily Sacrifice
                    </h2>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {PRESETS.map(p => (
                            <button
                                key={p.label}
                                type="button"
                                onClick={() => addSacrifice(p.label, p.amount)}
                                className="p-3 rounded-2xl bg-[#120E0A] border border-gold-500/25 hover:border-gold-400 text-left transition-all"
                            >
                                <div className="text-xs font-bold text-[#FAF6EE]">{p.label}</div>
                                <div className="text-sm font-mono font-black text-gold-300 mt-1">+${p.amount}</div>
                            </button>
                        ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2">
                        <input
                            type="text"
                            placeholder="Custom sacrifice (e.g. Walked instead of cab)"
                            value={label}
                            onChange={e => setLabel(e.target.value)}
                            className="sm:col-span-2 px-3.5 py-2.5 rounded-xl bg-[#120E0A] border border-gold-500/30 text-sm text-white"
                        />
                        <div className="flex gap-2">
                            <input
                                type="number"
                                min="1"
                                step="1"
                                value={amount}
                                onChange={e => setAmount(e.target.value)}
                                className="w-24 px-3 py-2.5 rounded-xl bg-[#120E0A] border border-gold-500/30 text-sm text-white"
                            />
                            <button
                                type="button"
                                onClick={() => addSacrifice()}
                                className="flex-1 px-4 py-2.5 rounded-xl bg-gold-500 text-[#120E0A] font-extrabold text-xs flex items-center justify-center gap-1"
                            >
                                <Plus className="w-4 h-4" /> Add
                            </button>
                        </div>
                    </div>
                </div>

                {/* History */}
                {entries.length > 0 && (
                    <div className="space-y-2">
                        {entries.map(e => (
                            <div key={e.id} className="rounded-2xl bg-[#18120D] border border-gold-500/20 px-4 py-3 flex items-center justify-between">
                                <div>
                                    <div className="text-sm font-semibold text-[#FAF6EE]">{e.label}</div>
                                    <div className="text-[11px] text-[#CFC5B4]">{e.date}</div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="font-mono font-bold text-gold-300">${e.amount.toFixed(2)}</span>
                                    <button
                                        type="button"
                                        onClick={() => saveEntries(entries.filter(x => x.id !== e.id))}
                                        className="p-1.5 rounded-lg bg-white/5 text-white/50 hover:text-rose-300"
                                        aria-label="Remove"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
