'use client';

import { useState } from 'react';
import { BookOpen, Volume2, Lock, CheckCircle2 } from 'lucide-react';
import dynamic from 'next/dynamic';
import { speakWithVoiceMode, VoiceModeSelector } from '@/components/audio/VoiceModeSelector';

const PayPalCheckout = dynamic(
    () => import('@/components/PayPalCheckout').then(m => m.PayPalCheckout),
    { ssr: false }
);

const CLASSICS = [
    {
        id: 'imitation',
        title: 'The Imitation of Christ — Thomas à Kempis',
        theme: 'Humility & Interior Peace (5-Min Summary)',
        summary: 'True peace is found not in avoiding crosses, but in uniting our daily work and hidden trials to Christ. "He who follows Me walks not in darkness." Seek simplicity of heart, speak less, pray more often, and trust God in dryness.',
    },
    {
        id: 'story-soul',
        title: 'Story of a Soul — St. Thérèse of Lisieux',
        theme: 'The Little Way of Confidence & Love (5-Min Summary)',
        summary: 'Holiness does not require grand deeds we cannot do; it is doing small, ordinary duties with extraordinary love. Offer every minor annoyance, smile, and hidden kindness as a rose to Jesus.',
    },
    {
        id: 'devout-life',
        title: 'Introduction to the Devout Life — St. Francis de Sales',
        theme: 'Holiness for Lay Families & Workers (5-Min Summary)',
        summary: 'Devotion belongs in the home, the marketplace, and the parish—not only the monastery. Begin each day with a brief morning offering, practice gentleness with family, and return calmly to God when distracted.',
    },
    {
        id: 'rerum-novarum',
        title: 'Rerum Novarum — Pope Leo XIII',
        theme: 'Catholic Social Teaching & Dignity of Labor (5-Min Summary)',
        summary: 'Every human person bears God’s image and deserves fair wages, rest on Sunday, and family protection. Charity and justice walk hand in hand to build a civilization of love.',
    },
];

export default function ClassicsLibraryPage() {
    const [sponsorBook, setSponsorBook] = useState<string | null>(null);
    const [sponsorName, setSponsorName] = useState('');
    const [step, setStep] = useState<'form' | 'pay' | 'done'>('form');

    return (
        <div className="min-h-screen bg-[#120E0A] text-[#FAF6EE] py-14 px-4">
            <div className="container mx-auto max-w-4xl space-y-8">
                <div className="text-center space-y-3">
                    <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-gold-500/15 border border-gold-400/30 text-gold-300 text-xs font-bold uppercase tracking-widest">
                        <BookOpen className="w-3.5 h-3.5" /> Catholic Classics &amp; Encyclicals
                    </span>
                    <h1 className="font-display text-3xl sm:text-5xl font-bold">5-Minute Spiritual Summaries</h1>
                    <p className="font-serif italic text-[#CFC5B4]">
                        Timeless Catholic wisdom you can read or listen to in five minutes a day.
                    </p>
                    <div className="pt-2">
                        <VoiceModeSelector />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {CLASSICS.map(c => (
                        <div key={c.id} className="rounded-3xl bg-[#18120D] border border-gold-500/30 p-6 flex flex-col justify-between space-y-4">
                            <div className="space-y-2">
                                <div className="text-[11px] font-bold text-gold-300 uppercase tracking-wider">{c.theme}</div>
                                <h2 className="font-display text-xl font-bold">{c.title}</h2>
                                <p className="font-serif text-sm text-[#EADFC8] leading-relaxed">{c.summary}</p>
                            </div>
                            <div className="flex flex-wrap gap-2 pt-2">
                                <button
                                    type="button"
                                    onClick={() => speakWithVoiceMode(`${c.title}. ${c.summary}`)}
                                    className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold flex items-center gap-1.5"
                                >
                                    <Volume2 className="w-3.5 h-3.5 text-gold-300" /> Listen (5m)
                                </button>
                                <button
                                    type="button"
                                    onClick={() => { setSponsorBook(c.title); setStep('form'); }}
                                    className="px-4 py-2 rounded-xl bg-gold-500/15 hover:bg-gold-500 text-gold-200 hover:text-[#120E0A] border border-gold-500/35 text-xs font-bold transition-all"
                                >
                                    Sponsor Chapter — $35
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                {sponsorBook && (
                    <div className="rounded-3xl bg-[#18120D] border-2 border-gold-400/50 p-6 max-w-md mx-auto space-y-4">
                        <h3 className="font-display text-lg font-bold text-gold-300">Sponsor: {sponsorBook}</h3>
                        {step === 'form' && (
                            <>
                                <input
                                    type="text"
                                    placeholder="Your Name (City, Country) *"
                                    value={sponsorName}
                                    onChange={e => setSponsorName(e.target.value)}
                                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#120E0A] border border-gold-500/30 text-sm text-white"
                                />
                                <button
                                    type="button"
                                    disabled={!sponsorName.trim()}
                                    onClick={() => setStep('pay')}
                                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#E8CA68] to-[#D4AF37] text-[#120E0A] font-extrabold text-xs disabled:opacity-50"
                                >
                                    Continue — $35
                                </button>
                            </>
                        )}
                        {step === 'pay' && (
                            <div className="space-y-3">
                                <div className="flex items-center gap-1.5 text-xs text-gold-300 font-bold">
                                    <Lock className="w-3.5 h-3.5" /> Sponsoring Classic Chapter ($35)
                                </div>
                                <PayPalCheckout
                                    amount={3500}
                                    description={`Classic Chapter Patronage (${sponsorName}): ${sponsorBook}`}
                                    onSuccess={() => {
                                        fetch('/api/offerings/record', {
                                            method: 'POST',
                                            headers: { 'Content-Type': 'application/json' },
                                            body: JSON.stringify({
                                                category: 'classics',
                                                title: `Sponsor Classic Chapter: ${sponsorBook}`,
                                                amountUsd: 35,
                                                donor: sponsorName,
                                            }),
                                        }).catch(() => {});
                                        setStep('done');
                                    }}
                                    onError={() => alert('Payment failed.')}
                                />
                            </div>
                        )}
                        {step === 'done' && (
                            <div className="text-center space-y-2">
                                <CheckCircle2 className="w-8 h-8 text-emerald-300 mx-auto" />
                                <div className="text-sm font-bold">Thank you for sponsoring Catholic Classics!</div>
                                <button type="button" onClick={() => setSponsorBook(null)} className="px-4 py-1.5 rounded-full bg-gold-500 text-[#120E0A] font-bold text-xs">Close</button>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
