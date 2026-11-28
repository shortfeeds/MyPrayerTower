'use client';

import { useEffect, useState } from 'react';
import { Sparkles, CheckCircle2 } from 'lucide-react';

const PRESETS = [
    { title: 'Feast of Our Lady of Guadalupe — Pray the Novena', ctaLabel: 'Join Rosary Room', ctaHref: '/rosary/room' },
    { title: 'First Friday Sacred Heart Devotion — Spend a Holy Hour', ctaLabel: 'Enter Adoration', ctaHref: '/adoration' },
    { title: 'All Souls Remembrance — Light a Free Candle for Loved Ones', ctaLabel: 'Remembrance Vault', ctaHref: '/remembrance-vault' },
];

export default function AdminFeastBannerPage() {
    const [enabled, setEnabled] = useState(false);
    const [title, setTitle] = useState('');
    const [ctaLabel, setCtaLabel] = useState('Join Rosary Room');
    const [ctaHref, setCtaHref] = useState('/rosary/room');
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        fetch('/api/feast-banner')
            .then(r => (r.ok ? r.json() : null))
            .then(data => {
                if (data?.banner) {
                    setEnabled(Boolean(data.banner.enabled));
                    setTitle(data.banner.title || '');
                    setCtaLabel(data.banner.ctaLabel || 'Join Rosary Room');
                    setCtaHref(data.banner.ctaHref || '/rosary/room');
                }
            })
            .catch(() => {});
    }, []);

    const publish = async (nextEnabled: boolean, nextTitle = title, nextLabel = ctaLabel, nextHref = ctaHref) => {
        setSaved(false);
        const res = await fetch('/api/feast-banner', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ enabled: nextEnabled, title: nextTitle, ctaLabel: nextLabel, ctaHref: nextHref }),
        });
        if (res.ok) {
            setEnabled(nextEnabled);
            setSaved(true);
        }
    };

    return (
        <div className="min-h-screen bg-[#120E0A] text-[#FAF6EE] py-12 px-4">
            <div className="container mx-auto max-w-2xl space-y-6">
                <div className="space-y-1">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-gold-300">
                        <Sparkles className="w-4 h-4" /> Admin Global Broadcast
                    </span>
                    <h1 className="font-display text-3xl font-bold">1-Click Global Feast Day Banner</h1>
                    <p className="text-xs text-[#CFC5B4]">Push a synchronized feast-day banner across the website and Android app.</p>
                </div>

                <div className="rounded-3xl bg-[#18120D] border border-gold-500/30 p-6 space-y-4">
                    <div className="flex items-center justify-between">
                        <span className="text-sm font-bold">Banner Status: {enabled ? 'LIVE' : 'OFF'}</span>
                        <button
                            type="button"
                            onClick={() => publish(!enabled)}
                            className={`px-4 py-1.5 rounded-full text-xs font-extrabold ${enabled ? 'bg-emerald-500 text-white' : 'bg-white/10 text-white'}`}
                        >
                            {enabled ? 'Turn Off Banner' : 'Enable Banner'}
                        </button>
                    </div>

                    <input
                        type="text"
                        placeholder="Banner headline (e.g. Feast of St. Joseph — Pray Today)"
                        value={title}
                        onChange={e => setTitle(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#120E0A] border border-gold-500/30 text-sm text-white"
                    />
                    <div className="grid grid-cols-2 gap-2">
                        <input
                            type="text"
                            placeholder="Button label"
                            value={ctaLabel}
                            onChange={e => setCtaLabel(e.target.value)}
                            className="px-3.5 py-2.5 rounded-xl bg-[#120E0A] border border-gold-500/30 text-sm text-white"
                        />
                        <input
                            type="text"
                            placeholder="Link path (e.g. /rosary/room)"
                            value={ctaHref}
                            onChange={e => setCtaHref(e.target.value)}
                            className="px-3.5 py-2.5 rounded-xl bg-[#120E0A] border border-gold-500/30 text-sm text-white"
                        />
                    </div>

                    <button
                        type="button"
                        onClick={() => publish(true)}
                        className="w-full py-3 rounded-xl bg-gradient-to-r from-[#E8CA68] to-[#D4AF37] text-[#120E0A] font-extrabold text-sm"
                    >
                        Publish Global Banner Now
                    </button>

                    {saved && (
                        <div className="flex items-center gap-2 text-xs text-emerald-300 font-semibold">
                            <CheckCircle2 className="w-4 h-4" /> Global Feast Day Banner updated!
                        </div>
                    )}
                </div>

                <div className="space-y-2">
                    <div className="text-xs font-bold uppercase tracking-wider text-gold-300">1-Click Presets</div>
                    {PRESETS.map(p => (
                        <button
                            key={p.title}
                            type="button"
                            onClick={() => {
                                setTitle(p.title);
                                setCtaLabel(p.ctaLabel);
                                setCtaHref(p.ctaHref);
                                publish(true, p.title, p.ctaLabel, p.ctaHref);
                            }}
                            className="w-full p-3.5 rounded-2xl bg-[#18120D] border border-gold-500/20 hover:border-gold-400 text-left text-xs font-semibold"
                        >
                            {p.title}
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}
