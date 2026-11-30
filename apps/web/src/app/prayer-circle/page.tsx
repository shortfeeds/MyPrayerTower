'use client';

import { useEffect, useState } from 'react';
import { Users, Share2, Heart, Plus, Check } from 'lucide-react';

interface CircleIntention {
    id: string;
    author: string;
    text: string;
    amens: number;
}

export default function PrayerCirclePage() {
    const [circleName, setCircleName] = useState('Our Family Prayer Circle');
    const [author, setAuthor] = useState('');
    const [intention, setIntention] = useState('');
    const [items, setItems] = useState<CircleIntention[]>([]);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        let activeCircle = 'Our Family Prayer Circle';
        try {
            const params = new URLSearchParams(window.location.search);
            const c = params.get('circle');
            if (c) {
                setCircleName(c);
                activeCircle = c;
            }
            const raw = JSON.parse(localStorage.getItem('mpt_family_circle') || '[]');
            if (Array.isArray(raw)) setItems(raw);
        } catch {}
        fetch(`/api/prayer-circle?circle=${encodeURIComponent(activeCircle)}`)
            .then(r => (r.ok ? r.json() : null))
            .then(d => {
                if (Array.isArray(d?.items) && d.items.length > 0) setItems(d.items);
            })
            .catch(() => {});
    }, []);

    const save = (next: CircleIntention[]) => {
        setItems(next);
        try {
            localStorage.setItem('mpt_family_circle', JSON.stringify(next));
        } catch {}
    };

    const addIntention = () => {
        if (!intention.trim()) return;
        const next: CircleIntention[] = [
            { id: `fc_${Date.now()}`, author: author.trim() || 'Family Member', text: intention.trim(), amens: 1 },
            ...items,
        ];
        save(next);
        fetch('/api/prayer-circle', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ circle: circleName, author: author.trim() || 'Family Member', text: intention.trim() }),
        }).catch(() => {});
        setIntention('');
    };

    const shareCircle = async () => {
        const url = `${window.location.origin}/prayer-circle?circle=${encodeURIComponent(circleName)}`;
        if (navigator.share) {
            await navigator.share({ title: circleName, text: `Join ${circleName} on MyPrayerTower`, url }).catch(() => {});
        } else {
            await navigator.clipboard.writeText(url).catch(() => {});
        }
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
    };

    return (
        <div className="min-h-screen bg-[#120E0A] text-[#FAF6EE] py-14 px-4">
            <div className="container mx-auto max-w-3xl space-y-8">
                <div className="text-center space-y-3">
                    <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-gold-500/15 border border-gold-400/30 text-gold-300 text-xs font-bold uppercase tracking-widest">
                        <Users className="w-3.5 h-3.5" /> Private Family Prayer Circle
                    </span>
                    <h1 className="font-display text-3xl sm:text-5xl font-bold">{circleName}</h1>
                    <p className="font-serif italic text-[#CFC5B4]">
                        Share intentions with your loved ones and pray &ldquo;Amen&rdquo; together across distances.
                    </p>
                </div>

                <div className="rounded-3xl bg-[#18120D] border border-gold-500/30 p-6 space-y-4">
                    <div className="flex flex-col sm:flex-row gap-2">
                        <input
                            type="text"
                            value={circleName}
                            onChange={e => setCircleName(e.target.value)}
                            placeholder="Circle Name"
                            className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#120E0A] border border-gold-500/30 text-sm text-white"
                        />
                        <button
                            type="button"
                            onClick={shareCircle}
                            className="px-5 py-2.5 rounded-xl bg-gold-500/15 hover:bg-gold-500 text-gold-200 hover:text-[#120E0A] border border-gold-500/35 text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
                        >
                            {copied ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
                            <span>{copied ? 'Invite Link Copied' : 'Share Invite Link'}</span>
                        </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <input
                            type="text"
                            placeholder="Your Name"
                            value={author}
                            onChange={e => setAuthor(e.target.value)}
                            className="px-3.5 py-2.5 rounded-xl bg-[#120E0A] border border-gold-500/30 text-sm text-white"
                        />
                        <input
                            type="text"
                            placeholder="Family Prayer Intention *"
                            value={intention}
                            onChange={e => setIntention(e.target.value)}
                            className="sm:col-span-2 px-3.5 py-2.5 rounded-xl bg-[#120E0A] border border-gold-500/30 text-sm text-white"
                        />
                    </div>
                    <button
                        type="button"
                        onClick={addIntention}
                        className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#E8CA68] to-[#D4AF37] text-[#120E0A] font-extrabold text-xs flex items-center gap-1.5"
                    >
                        <Plus className="w-4 h-4" /> Post to Family Circle
                    </button>
                </div>

                <div className="space-y-3">
                    {items.map(item => (
                        <div key={item.id} className="rounded-2xl bg-[#18120D] border border-gold-500/25 p-5 flex items-center justify-between gap-4">
                            <div>
                                <div className="text-xs font-bold text-gold-300">{item.author}</div>
                                <p className="font-serif text-base text-[#FAF6EE] mt-1">{item.text}</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => save(items.map(x => x.id === item.id ? { ...x, amens: x.amens + 1 } : x))}
                                className="shrink-0 px-4 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/30 text-emerald-200 text-xs font-bold flex items-center gap-1.5"
                            >
                                <Heart className="w-3.5 h-3.5" /> Amen ({item.amens})
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
