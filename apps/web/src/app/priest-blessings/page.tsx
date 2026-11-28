'use client';

import { useState } from 'react';
import { Volume2, Heart, Lock, CheckCircle2 } from 'lucide-react';
import dynamic from 'next/dynamic';
import { speakWithVoiceMode } from '@/components/audio/VoiceModeSelector';

const PayPalCheckout = dynamic(
    () => import('@/components/PayPalCheckout').then(m => m.PayPalCheckout),
    { ssr: false }
);

const BLESSINGS = [
    {
        id: 'sick',
        title: 'Blessing for the Sick & Suffering',
        text: 'May the Lord Jesus Christ be with you to defend you, within you to preserve you, before you to lead you, and above you to bless you in body and soul. In the name of the Father, and of the Son, and of the Holy Spirit. Amen.',
    },
    {
        id: 'mothers',
        title: 'Blessing for Expectant Mothers & Families',
        text: 'May Almighty God, who blessed Sarah and Elizabeth and entrusted His Son to Mary, watch tenderly over mother and child with peace, health, and angelic protection. Amen.',
    },
    {
        id: 'peace',
        title: 'Blessing for Anxiety & Peace at Home',
        text: 'The peace of God, which surpasses all understanding, guard your heart and your mind in Christ Jesus. May calm rest upon your household tonight and always. Amen.',
    },
];

export default function PriestBlessingsPage() {
    const [stipend, setStipend] = useState<number | null>(null);
    const [donor, setDonor] = useState('');
    const [step, setStep] = useState<'form' | 'pay' | 'done'>('form');

    return (
        <div className="min-h-screen bg-[#120E0A] text-[#FAF6EE] py-14 px-4">
            <div className="container mx-auto max-w-4xl space-y-8">
                <div className="text-center space-y-3">
                    <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-gold-500/15 border border-gold-400/30 text-gold-300 text-xs font-bold uppercase tracking-widest">
                        <Heart className="w-3.5 h-3.5" /> Pastoral Care &amp; Clergy Support
                    </span>
                    <h1 className="font-display text-3xl sm:text-5xl font-bold">30-Second Priest Blessings</h1>
                    <p className="font-serif italic text-[#CFC5B4]">
                        Listen to a short blessing for your need, with an optional Thank-a-Priest stipend supporting rural clergy.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                    {BLESSINGS.map(b => (
                        <div key={b.id} className="rounded-3xl bg-[#18120D] border border-gold-500/30 p-6 flex flex-col justify-between space-y-4">
                            <div className="space-y-2">
                                <h2 className="font-display text-lg font-bold text-gold-300">{b.title}</h2>
                                <p className="font-serif italic text-sm text-[#EADFC8] leading-relaxed">&ldquo;{b.text}&rdquo;</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => speakWithVoiceMode(`${b.title}. ${b.text}`)}
                                className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-gold-500 hover:text-[#120E0A] text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
                            >
                                <Volume2 className="w-4 h-4" /> Hear 30s Blessing
                            </button>
                        </div>
                    ))}
                </div>

                <div className="rounded-3xl bg-gradient-to-br from-[#0A101E] via-[#131C33] to-[#0A101E] border-2 border-gold-400/45 p-7 text-center space-y-4">
                    <h2 className="font-display text-2xl font-bold">Send a Thank-a-Priest Stipend</h2>
                    <p className="text-xs text-[#CFC5B4] max-w-lg mx-auto">
                        100% voluntary gratitude gifts support rural mission priests and seminarian formation.
                    </p>
                    <div className="flex justify-center gap-3">
                        <button type="button" onClick={() => { setStipend(5); setStep('form'); }} className="px-6 py-2.5 rounded-xl bg-gold-500/20 hover:bg-gold-500 text-gold-200 hover:text-[#120E0A] border border-gold-400/40 text-xs font-extrabold transition-all">Thank a Priest — $5</button>
                        <button type="button" onClick={() => { setStipend(15); setStep('form'); }} className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#E8CA68] to-[#D4AF37] text-[#120E0A] text-xs font-extrabold">Thank a Priest — $15</button>
                    </div>

                    {stipend && step === 'form' && (
                        <div className="max-w-sm mx-auto space-y-3 pt-2">
                            <input type="text" placeholder="Your Name (City, Country) *" value={donor} onChange={e => setDonor(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-[#120E0A] border border-gold-500/30 text-xs text-white" />
                            <button type="button" disabled={!donor.trim()} onClick={() => setStep('pay')} className="w-full py-2.5 rounded-xl bg-gold-500 text-[#120E0A] font-extrabold text-xs disabled:opacity-50">
                                Continue — ${stipend}
                            </button>
                        </div>
                    )}
                    {stipend && step === 'pay' && (
                        <div className="max-w-sm mx-auto space-y-3 pt-2">
                            <div className="flex items-center justify-center gap-1.5 text-xs text-gold-300 font-bold">
                                <Lock className="w-3.5 h-3.5" /> Thank-a-Priest Stipend (${stipend})
                            </div>
                            <PayPalCheckout
                                amount={stipend * 100}
                                description={`Thank-a-Priest Stipend from ${donor}`}
                                onSuccess={() => {
                                    fetch('/api/offerings/record', {
                                        method: 'POST',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify({
                                            category: 'clergy',
                                            title: 'Thank-a-Priest Stipend',
                                            amountUsd: stipend,
                                            donor,
                                        }),
                                    }).catch(() => {});
                                    setStep('done');
                                }}
                                onError={() => alert('Payment failed.')}
                            />
                        </div>
                    )}
                    {stipend && step === 'done' && (
                        <div className="flex items-center justify-center gap-2 text-xs text-emerald-300 font-bold">
                            <CheckCircle2 className="w-4 h-4" /> May God bless you for supporting our priests!
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
