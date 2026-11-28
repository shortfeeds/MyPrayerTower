'use client';

import { useState } from 'react';
import { Sparkles, Share2, Check, Printer, Lock, CheckCircle2 } from 'lucide-react';
import dynamic from 'next/dynamic';

const PayPalCheckout = dynamic(
    () => import('@/components/PayPalCheckout').then(m => m.PayPalCheckout),
    { ssr: false }
);

const OCCASIONS = [
    'Birthday Blessing',
    'Wedding Anniversary',
    'Baptism & Confirmation',
    'First Holy Communion',
    'Catholic Marriage Blessing',
    'Feast Day Greeting',
    'In Loving Memory',
];

export default function BlessingCardStudioPage() {
    const [occasion, setOccasion] = useState(OCCASIONS[0]);
    const [recipient, setRecipient] = useState('');
    const [message, setMessage] = useState('May the Lord bless you and keep you, and shine His face upon you.');
    const [shared, setShared] = useState(false);
    const [certStep, setCertStep] = useState<'idle' | 'pay' | 'ready'>('idle');

    const handleShare = async () => {
        const text = `✠ ${occasion} for ${recipient || 'You'} ✠\n"${message}"\n\nSent with prayer from MyPrayerTower Sanctuary: https://www.myprayertower.com/blessings/studio`;
        if (navigator.share) {
            await navigator.share({ title: occasion, text }).catch(() => {});
            setShared(true);
            return;
        }
        await navigator.clipboard.writeText(text).catch(() => {});
        setShared(true);
        setTimeout(() => setShared(false), 2500);
    };

    return (
        <div className="min-h-screen bg-[#120E0A] text-[#FAF6EE] py-14 px-4">
            <div className="container mx-auto max-w-4xl space-y-8">
                <div className="text-center space-y-3">
                    <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-gold-500/15 border border-gold-400/30 text-gold-300 text-xs font-bold uppercase tracking-widest">
                        <Sparkles className="w-3.5 h-3.5" /> Free Blessing Card Studio
                    </span>
                    <h1 className="font-display text-3xl sm:text-5xl font-bold">Send a Sacred Blessing Card</h1>
                    <p className="font-serif italic text-[#CFC5B4]">
                        Create &amp; share free Catholic blessing cards for birthdays, anniversaries, and feast days.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                    <div className="rounded-3xl bg-[#18120D] border border-gold-500/30 p-6 space-y-4">
                        <div>
                            <label className="block text-xs font-bold text-gold-300 mb-1.5">Occasion</label>
                            <select
                                value={occasion}
                                onChange={e => setOccasion(e.target.value)}
                                className="w-full px-3.5 py-2.5 rounded-xl bg-[#120E0A] border border-gold-500/30 text-sm text-white"
                            >
                                {OCCASIONS.map(o => <option key={o} value={o}>{o}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gold-300 mb-1.5">Recipient Name</label>
                            <input
                                type="text"
                                placeholder="e.g. Maria & Joseph"
                                value={recipient}
                                onChange={e => setRecipient(e.target.value)}
                                className="w-full px-3.5 py-2.5 rounded-xl bg-[#120E0A] border border-gold-500/30 text-sm text-white"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold text-gold-300 mb-1.5">Blessing Message</label>
                            <textarea
                                rows={3}
                                value={message}
                                onChange={e => setMessage(e.target.value)}
                                className="w-full px-3.5 py-2.5 rounded-xl bg-[#120E0A] border border-gold-500/30 text-sm text-white"
                            />
                        </div>
                        <button
                            type="button"
                            onClick={handleShare}
                            data-engagement="Share Prayer / Intention"
                            data-category="social"
                            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#E8CA68] to-[#D4AF37] text-[#120E0A] font-extrabold text-sm flex items-center justify-center gap-2"
                        >
                            {shared ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
                            <span>{shared ? 'Blessing Copied & Ready!' : 'Share Blessing Card — Free'}</span>
                        </button>
                    </div>

                    {/* Live Card Preview */}
                    <div className="rounded-3xl bg-gradient-to-br from-[#0A101E] via-[#121D36] to-[#0A101E] border-2 border-gold-400/60 p-8 text-center space-y-4 shadow-2xl">
                        <div className="text-gold-300 text-xs font-bold uppercase tracking-[0.25em]">
                            ✠ {occasion} ✠
                        </div>
                        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#FAF6EE]">
                            {recipient || 'For Someone Beloved'}
                        </h2>
                        <p className="font-serif italic text-lg text-[#EADFC8] leading-relaxed">
                            &ldquo;{message}&rdquo;
                        </p>
                        <div className="pt-4 border-t border-gold-500/25 text-[11px] text-gold-300/80">
                            MyPrayerTower Catholic Sanctuary • myprayertower.com
                        </div>
                    </div>
                </div>

                {/* Printable Gold-Foil Keepsake Certificate ($7) */}
                <div className="rounded-3xl bg-[#18120D] border border-gold-500/35 p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
                    <div className="space-y-1.5">
                        <div className="text-xs font-bold uppercase tracking-widest text-gold-300">Archival Keepsake Edition</div>
                        <h2 className="font-display text-xl font-bold">Printable Gold-Foil Parchment Certificate</h2>
                        <p className="text-xs text-[#CFC5B4] max-w-xl">
                            Unlock a frame-ready high-resolution printable certificate for {recipient || 'your loved one'} with sanctuary seal (free for Sanctuary Guardians).
                        </p>
                    </div>
                    {certStep === 'idle' && (
                        <button
                            type="button"
                            onClick={() => setCertStep('pay')}
                            className="shrink-0 px-6 py-3 rounded-xl bg-gradient-to-r from-[#E8CA68] to-[#D4AF37] text-[#120E0A] font-extrabold text-xs flex items-center gap-2"
                        >
                            <Printer className="w-4 h-4" /> Get Keepsake PDF — $7
                        </button>
                    )}
                    {certStep === 'pay' && (
                        <div className="w-full sm:w-80 space-y-2">
                            <div className="flex items-center gap-1.5 text-xs text-gold-300 font-bold">
                                <Lock className="w-3.5 h-3.5" /> Keepsake Certificate ($7.00)
                            </div>
                            <PayPalCheckout
                                amount={700}
                                description={`Printable Keepsake Blessing Certificate: ${occasion} for ${recipient || 'Beloved'}`}
                                onSuccess={() => {
                                    fetch('/api/offerings/record', {
                                        method: 'POST',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify({
                                            category: 'keepsake',
                                            title: `Printable Keepsake Certificate (${occasion})`,
                                            amountUsd: 7,
                                            donor: recipient || 'Beloved',
                                        }),
                                    }).catch(() => {});
                                    setCertStep('ready');
                                }}
                                onError={() => alert('Payment failed.')}
                            />
                        </div>
                    )}
                    {certStep === 'ready' && (
                        <button
                            type="button"
                            onClick={() => window.print()}
                            className="shrink-0 px-6 py-3 rounded-xl bg-emerald-500 text-white font-extrabold text-xs flex items-center gap-2"
                        >
                            <CheckCircle2 className="w-4 h-4" /> Print / Save Parchment PDF
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
