'use client';

import { useEffect, useState } from 'react';
import { Flame, Plus, Trash2, Calendar, Crown, Lock, CheckCircle2 } from 'lucide-react';
import dynamic from 'next/dynamic';
import { openOfferingModal } from '@/components/offerings/UniversalOfferingModal';

const PayPalCheckout = dynamic(
    () => import('@/components/PayPalCheckout').then(m => m.PayPalCheckout),
    { ssr: false }
);

interface LovedOne {
    id: string;
    name: string;
    date: string;
    note: string;
}

interface MemorialPlaque {
    id: string;
    honoree: string;
    donor: string;
    tier: number;
}

const DEFAULT_PLAQUES: MemorialPlaque[] = [
    { id: 'p1', honoree: 'Maria Clara Santos', donor: 'Elena Santos (Manila, Philippines)', tier: 50 },
    { id: 'p2', honoree: 'Thomas & Margaret O’Connor', donor: 'Patrick O’Connor (Dublin, Ireland)', tier: 100 },
];

export default function RemembranceVaultPage() {
    const [items, setItems] = useState<LovedOne[]>([]);
    const [name, setName] = useState('');
    const [date, setDate] = useState('');
    const [note, setNote] = useState('Eternal rest grant unto them, O Lord.');
    const [plaques, setPlaques] = useState<MemorialPlaque[]>(DEFAULT_PLAQUES);
    const [plaqueTier, setPlaqueTier] = useState<25 | 50 | 100>(50);
    const [plaqueHonoree, setPlaqueHonoree] = useState('');
    const [plaqueDonor, setPlaqueDonor] = useState('');
    const [plaqueCityCountry, setPlaqueCityCountry] = useState('');
    const [plaqueStep, setPlaqueStep] = useState<'form' | 'pay' | 'done'>('form');
    const [remindersOn, setRemindersOn] = useState(true);

    useEffect(() => {
        try {
            const raw = JSON.parse(localStorage.getItem('mpt_remembrance_vault') || '[]');
            if (Array.isArray(raw)) setItems(raw);
        } catch {}
    }, []);

    const saveList = (next: LovedOne[]) => {
        setItems(next);
        try {
            localStorage.setItem('mpt_remembrance_vault', JSON.stringify(next));
        } catch {}
    };

    const addPerson = () => {
        if (!name.trim()) return;
        const next: LovedOne[] = [{ id: `lv_${Date.now()}`, name: name.trim(), date, note: note.trim() }, ...items];
        saveList(next);
        fetch('/api/remembrance-vault', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: name.trim(), date, note: note.trim(), remindersOn }),
        }).catch(() => {});
        setName('');
    };

    return (
        <div className="min-h-screen bg-[#120E0A] text-[#FAF6EE] py-14 px-4">
            <div className="container mx-auto max-w-3xl space-y-8">
                <div className="text-center space-y-3">
                    <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-gold-500/15 border border-gold-400/30 text-gold-300 text-xs font-bold uppercase tracking-widest">
                        <Calendar className="w-3.5 h-3.5" /> All Souls &amp; Anniversaries
                    </span>
                    <h1 className="font-display text-3xl sm:text-5xl font-bold">Remember My Loved Ones</h1>
                    <p className="font-serif italic text-[#CFC5B4]">
                        Keep a private sanctuary vault of departed family members &amp; anniversary dates.
                    </p>
                </div>

                <div className="rounded-3xl bg-[#18120D] border border-gold-500/30 p-6 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                            type="text"
                            placeholder="Loved One's Name *"
                            value={name}
                            onChange={e => setName(e.target.value)}
                            className="px-3.5 py-2.5 rounded-xl bg-[#120E0A] border border-gold-500/30 text-sm text-white"
                        />
                        <input
                            type="date"
                            value={date}
                            onChange={e => setDate(e.target.value)}
                            className="px-3.5 py-2.5 rounded-xl bg-[#120E0A] border border-gold-500/30 text-sm text-white"
                        />
                    </div>
                    <input
                        type="text"
                        placeholder="Prayer / Remembrance Note"
                        value={note}
                        onChange={e => setNote(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#120E0A] border border-gold-500/30 text-sm text-white"
                    />
                    <button
                        type="button"
                        onClick={addPerson}
                        className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#E8CA68] to-[#D4AF37] text-[#120E0A] font-extrabold text-xs flex items-center gap-2"
                    >
                        <Plus className="w-4 h-4" /> Save to Remembrance Vault
                    </button>
                    <label className="flex items-center gap-2 text-xs text-[#CFC5B4] pt-1 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={remindersOn}
                            onChange={e => setRemindersOn(e.target.checked)}
                            className="accent-amber-400"
                        />
                        <span>Enable 1-day-before Anniversary Remembrance alerts</span>
                    </label>
                </div>

                {remindersOn && items.some(i => {
                    if (!i.date) return false;
                    const parts = i.date.split('-');
                    if (parts.length !== 3) return false;
                    const now = new Date();
                    const anniv = new Date(now.getFullYear(), Number(parts[1]) - 1, Number(parts[2]));
                    const diffDays = Math.ceil((anniv.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
                    return diffDays >= 0 && diffDays <= 7;
                }) && (
                    <div className="rounded-2xl bg-amber-500/15 border border-amber-400/40 p-4 text-xs text-amber-200 flex items-center justify-between gap-3">
                        <span>Upcoming loved one anniversary within 7 days — offer a free candle or Holy Mass.</span>
                        <button type="button" onClick={() => openOfferingModal('mass', {})} className="shrink-0 px-3 py-1.5 rounded-lg bg-amber-400 text-black font-bold">
                            Offer Mass
                        </button>
                    </div>
                )}

                <div className="space-y-3">
                    {items.map(item => (
                        <div key={item.id} className="rounded-2xl bg-[#18120D] border border-gold-500/25 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div>
                                <div className="font-display text-lg font-bold text-[#FAF6EE]">{item.name}</div>
                                {item.date && <div className="text-xs text-gold-300 mt-0.5">Anniversary: {item.date}</div>}
                                <p className="text-xs italic text-[#CFC5B4] mt-1">{item.note}</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => openOfferingModal('candle', { recipient: item.name, intention: `In loving memory of ${item.name}. ${item.note}` })}
                                    className="px-4 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500 text-amber-200 hover:text-black border border-amber-400/30 text-xs font-bold flex items-center gap-1.5 transition-all"
                                >
                                    <Flame className="w-3.5 h-3.5" /> Light Candle — Free
                                </button>
                                <button
                                    type="button"
                                    onClick={() => saveList(items.filter(x => x.id !== item.id))}
                                    className="p-2 rounded-xl bg-white/5 hover:bg-rose-500/20 text-white/60 hover:text-rose-300"
                                    aria-label="Remove"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                {/* All Souls Permanent Memorial Plaque */}
                <div className="rounded-3xl bg-gradient-to-br from-[#0A101E] via-[#131C33] to-[#0A101E] border-2 border-gold-400/50 p-6 sm:p-8 space-y-5">
                    <div className="space-y-1">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-gold-300">
                            <Crown className="w-4 h-4" /> All Souls Memorial Wall
                        </span>
                        <h2 className="font-display text-2xl font-bold">Dedicate a Permanent Memorial Plaque</h2>
                        <p className="text-xs text-[#CFC5B4]">
                            Place a gold-bordered digital memorial plaque with a perpetual flame and annual All Souls Day Mass inclusion.
                        </p>
                    </div>

                    {plaqueStep === 'form' && (
                        <div className="space-y-3">
                            <div className="grid grid-cols-3 gap-2">
                                {([25, 50, 100] as const).map(t => (
                                    <button
                                        key={t}
                                        type="button"
                                        onClick={() => setPlaqueTier(t)}
                                        className={`p-3 rounded-xl border text-center ${plaqueTier === t ? 'border-gold-400 bg-gold-500/20 text-gold-200' : 'border-white/10 bg-[#120E0A] text-white/75'}`}
                                    >
                                        <div className="text-base font-mono font-black">${t}</div>
                                        <div className="text-[10px]">{t === 25 ? 'Silver' : t === 50 ? 'Gold' : 'Perpetual'}</div>
                                    </button>
                                ))}
                            </div>
                            <input type="text" placeholder="In Loving Memory Of (Name) *" value={plaqueHonoree} onChange={e => setPlaqueHonoree(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-[#120E0A] border border-gold-500/30 text-sm text-white" />
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                <input type="text" placeholder="Your Name *" value={plaqueDonor} onChange={e => setPlaqueDonor(e.target.value)} className="px-3.5 py-2.5 rounded-xl bg-[#120E0A] border border-gold-500/30 text-sm text-white" />
                                <input type="text" placeholder="City, Country *" value={plaqueCityCountry} onChange={e => setPlaqueCityCountry(e.target.value)} className="px-3.5 py-2.5 rounded-xl bg-[#120E0A] border border-gold-500/30 text-sm text-white" />
                            </div>
                            <button
                                type="button"
                                disabled={!plaqueHonoree.trim() || !plaqueDonor.trim()}
                                onClick={() => {
                                    fetch('/api/offerings/record', {
                                        method: 'POST',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify({
                                            status: 'ATTEMPTED',
                                            category: 'memorial',
                                            title: `Star of Bethlehem / Memorial Plaque: ${plaqueHonoree.trim()}`,
                                            amountUsd: plaqueTier,
                                            donor: plaqueDonor.trim(),
                                            country: plaqueCityCountry.trim() || undefined,
                                            recipient: plaqueHonoree.trim(),
                                            pageUrl: '/remembrance-vault',
                                        }),
                                    }).catch(() => {});
                                    setPlaqueStep('pay');
                                }}
                                data-engagement="Star of Bethlehem Memorial"
                                data-category="offering"
                                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#E8CA68] to-[#D4AF37] text-[#120E0A] font-extrabold text-sm disabled:opacity-50"
                            >
                                Dedicate Memorial / Star of Bethlehem — ${plaqueTier}
                            </button>
                            <button
                                type="button"
                                onClick={() => openOfferingModal('candle', { recipient: plaqueHonoree || 'Loved One in Heaven', intention: 'First Christmas in Heaven — Free Star of Bethlehem Candle' })}
                                className="w-full py-2 rounded-xl bg-white/5 hover:bg-white/10 text-gold-200 text-xs font-bold"
                            >
                                Or Light a Free &ldquo;First Christmas in Heaven&rdquo; Candle
                            </button>
                        </div>
                    )}

                    {plaqueStep === 'pay' && (
                        <div className="space-y-3">
                            <div className="flex items-center justify-center gap-2 text-gold-300 text-xs font-bold">
                                <Lock className="w-4 h-4" /> Memorial Plaque for {plaqueHonoree} (${plaqueTier})
                            </div>
                            <PayPalCheckout
                                amount={plaqueTier * 100}
                                description={`Memorial Plaque for ${plaqueHonoree} by ${plaqueDonor} (${plaqueCityCountry})`}
                                onSuccess={() => {
                                    const donorFmt = plaqueCityCountry.trim() ? `${plaqueDonor.trim()} (${plaqueCityCountry.trim()})` : plaqueDonor.trim();
                                    fetch('/api/offerings/record', {
                                        method: 'POST',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify({
                                            category: 'memorial',
                                            title: `Star of Bethlehem / Memorial Plaque: ${plaqueHonoree.trim()}`,
                                            amountUsd: plaqueTier,
                                            donor: donorFmt,
                                        }),
                                    }).catch(() => {});
                                    setPlaques(prev => [{ id: `p_${Date.now()}`, honoree: plaqueHonoree.trim(), donor: donorFmt, tier: plaqueTier }, ...prev]);
                                    setPlaqueStep('done');
                                }}
                                onError={() => alert('Payment failed.')}
                            />
                        </div>
                    )}

                    {plaqueStep === 'done' && (
                        <div className="text-center py-3 space-y-2">
                            <CheckCircle2 className="w-8 h-8 text-emerald-300 mx-auto" />
                            <div className="font-display text-lg font-bold">Memorial Plaque Consecrated</div>
                            <button type="button" onClick={() => { setPlaqueHonoree(''); setPlaqueStep('form'); }} className="px-4 py-1.5 rounded-full bg-gold-500 text-[#120E0A] font-bold text-xs">Done</button>
                        </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                        {plaques.map(p => (
                            <div key={p.id} className="p-4 rounded-2xl bg-[#090E18]/90 border border-gold-400/40 text-center space-y-1">
                                <div className="text-[10px] uppercase tracking-widest text-gold-400 font-bold">✠ In Loving Memory ✠</div>
                                <div className="font-display text-base font-bold text-[#FAF6EE]">{p.honoree}</div>
                                <div className="text-[11px] text-[#CFC5B4]">Requested by {p.donor}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
