'use client';

import { useState } from 'react';
import { Church, Check, Lock, CheckCircle2 } from 'lucide-react';
import dynamic from 'next/dynamic';

const PayPalCheckout = dynamic(
    () => import('@/components/PayPalCheckout').then(m => m.PayPalCheckout),
    { ssr: false }
);

export default function FeaturedParishPage() {
    const [orgName, setOrgName] = useState('');
    const [cityCountry, setCityCountry] = useState('');
    const [email, setEmail] = useState('');
    const [plan, setPlan] = useState<'monthly' | 'annual' | 'parish_pass' | 'retreat_mo' | 'retreat_yr'>('monthly');
    const [step, setStep] = useState<'form' | 'pay' | 'done'>('form');

    const price =
        plan === 'monthly' ? 49 :
        plan === 'annual' ? 199 :
        plan === 'parish_pass' ? 149 :
        plan === 'retreat_mo' ? 79 : 299;

    return (
        <div className="min-h-screen bg-[#120E0A] text-[#FAF6EE] py-14 px-4">
            <div className="container mx-auto max-w-3xl space-y-8">
                <div className="text-center space-y-3">
                    <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-gold-500/15 border border-gold-400/30 text-gold-300 text-xs font-bold uppercase tracking-widest">
                        <Church className="w-3.5 h-3.5" /> Catholic Parishes, Shrines &amp; Retreats
                    </span>
                    <h1 className="font-display text-3xl sm:text-5xl font-bold">Feature Your Parish or Retreat Center</h1>
                    <p className="font-serif italic text-[#CFC5B4]">
                        Reach faithful Catholic pilgrims searching for Mass times, retreats, and pilgrimages worldwide.
                    </p>
                </div>

                <div className="rounded-3xl bg-[#18120D] border-2 border-gold-500/35 p-6 sm:p-8 space-y-5">
                    {step === 'form' && (
                        <>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                <button type="button" onClick={() => setPlan('monthly')} className={`p-4 rounded-2xl border text-left ${plan === 'monthly' ? 'border-gold-400 bg-gold-500/15' : 'border-white/10 bg-[#120E0A]'}`}>
                                    <div className="font-bold text-sm">Monthly Featured Parish</div>
                                    <div className="text-xl font-mono font-black text-gold-300 mt-1">$49 / mo</div>
                                </button>
                                <button type="button" onClick={() => setPlan('annual')} className={`p-4 rounded-2xl border text-left ${plan === 'annual' ? 'border-gold-400 bg-gold-500/15' : 'border-white/10 bg-[#120E0A]'}`}>
                                    <div className="font-bold text-sm">Annual Sanctuary Partner</div>
                                    <div className="text-xl font-mono font-black text-gold-300 mt-1">$199 / yr</div>
                                </button>
                                <button type="button" onClick={() => setPlan('parish_pass')} className={`p-4 rounded-2xl border text-left ${plan === 'parish_pass' ? 'border-gold-400 bg-gold-500/15' : 'border-white/10 bg-[#120E0A]'}`}>
                                    <div className="font-bold text-sm">Parish &amp; School Pass</div>
                                    <div className="text-xl font-mono font-black text-gold-300 mt-1">$149 / yr</div>
                                    <div className="text-[10px] text-[#CFC5B4] mt-1">Private Rosary Room, QR Posters &amp; Bulk Certificates</div>
                                </button>
                                <button type="button" onClick={() => setPlan('retreat_mo')} className={`p-4 rounded-2xl border text-left ${plan === 'retreat_mo' ? 'border-gold-400 bg-gold-500/15' : 'border-white/10 bg-[#120E0A]'}`}>
                                    <div className="font-bold text-sm">Retreat / Shrine (Monthly)</div>
                                    <div className="text-xl font-mono font-black text-gold-300 mt-1">$79 / mo</div>
                                </button>
                                <button type="button" onClick={() => setPlan('retreat_yr')} className={`p-4 rounded-2xl border text-left sm:col-span-2 lg:col-span-2 ${plan === 'retreat_yr' ? 'border-gold-400 bg-gold-500/15' : 'border-white/10 bg-[#120E0A]'}`}>
                                    <div className="font-bold text-sm">Retreat, Shrine &amp; Pilgrimage Annual Spotlight</div>
                                    <div className="text-xl font-mono font-black text-gold-300 mt-1">$299 / yr</div>
                                    <div className="text-[10px] text-[#CFC5B4] mt-1">Featured across Adoration, Lectio Divina &amp; Directory</div>
                                </button>
                            </div>
                            <ul className="space-y-1.5 text-xs text-[#CFC5B4]">
                                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> Top placement in Church &amp; Pilgrimage Directory</li>
                                <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> Verified Badge + Direct Mass Schedule &amp; Website Link</li>
                            </ul>
                            <input type="text" placeholder="Parish / Shrine / Retreat Center Name *" value={orgName} onChange={e => setOrgName(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-[#120E0A] border border-gold-500/30 text-sm text-white" />
                            <input type="text" placeholder="City, Country *" value={cityCountry} onChange={e => setCityCountry(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-[#120E0A] border border-gold-500/30 text-sm text-white" />
                            <input type="email" placeholder="Coordinator Email *" value={email} onChange={e => setEmail(e.target.value)} className="w-full px-3.5 py-2.5 rounded-xl bg-[#120E0A] border border-gold-500/30 text-sm text-white" />
                            <button
                                type="button"
                                disabled={!orgName.trim() || !cityCountry.trim()}
                                onClick={() => {
                                    fetch('/api/offerings/record', {
                                        method: 'POST',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify({
                                            status: 'ATTEMPTED',
                                            category: 'b2b',
                                            title: `Featured Listing (${plan}): ${orgName.trim()}`,
                                            amountUsd: price,
                                            donor: orgName.trim(),
                                            email: email.trim() || undefined,
                                            country: cityCountry.trim(),
                                            pageUrl: '/for-churches/featured',
                                        }),
                                    }).catch(() => {});
                                    setStep('pay');
                                }}
                                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#E8CA68] to-[#D4AF37] text-[#120E0A] font-extrabold text-sm disabled:opacity-50"
                            >
                                Continue to Sponsorship — ${price}
                            </button>
                        </>
                    )}
                    {step === 'pay' && (
                        <div className="space-y-4">
                            <div className="text-center">
                                <Lock className="w-7 h-7 text-gold-300 mx-auto mb-1" />
                                <h3 className="font-display text-lg font-bold">{orgName} ({cityCountry})</h3>
                            </div>
                            <PayPalCheckout
                                amount={price * 100}
                                description={`Featured Parish Listing: ${orgName} (${cityCountry})`}
                                onSuccess={() => {
                                    fetch('/api/offerings/record', {
                                        method: 'POST',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify({
                                            category: 'b2b',
                                            title: `Featured Listing (${plan}): ${orgName}`,
                                            amountUsd: price,
                                            donor: `${orgName} (${cityCountry})`,
                                        }),
                                    }).catch(() => {});
                                    setStep('done');
                                }}
                                onError={() => alert('Payment failed.')}
                            />
                        </div>
                    )}
                    {step === 'done' && (
                        <div className="text-center py-4 space-y-2">
                            <CheckCircle2 className="w-10 h-10 text-emerald-300 mx-auto" />
                            <h3 className="font-display text-xl font-bold">Featured Listing Confirmed!</h3>
                            <p className="text-xs text-[#CFC5B4]">Our parish onboarding team will activate your verified spotlight shortly.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
