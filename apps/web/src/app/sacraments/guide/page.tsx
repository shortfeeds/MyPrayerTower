'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Sparkles, CheckSquare, Square, ArrowRight } from 'lucide-react';

const TRACKS = [
    {
        id: 'baptism',
        title: 'Infant & Child Baptism',
        prayer: 'Lord Jesus, welcome this child into Your Church, clothe them in white grace, and bless their parents and godparents.',
        steps: [
            'Choose practicing Catholic godparents (Confirmation & active faith)',
            'Contact your local parish for Baptismal prep class dates',
            'Select a Christian / Patron Saint name for your child',
            'Prepare a white Baptismal garment & candle',
        ],
    },
    {
        id: 'marriage',
        title: 'Catholic Matrimony (Pre-Cana)',
        prayer: 'Father, unite this couple in selfless love after the image of Christ and His Church. Grant them fidelity, patience, and joy.',
        steps: [
            'Meet with your parish priest 6–12 months before the wedding',
            'Complete Pre-Cana marriage preparation & NFP introduction',
            'Obtain recent Baptismal & Confirmation certificates',
            'Go to Confession together before the wedding Mass',
        ],
    },
    {
        id: 'rcia',
        title: 'OCIA / RCIA (Becoming Catholic)',
        prayer: 'Come, Holy Spirit, illuminate the mind and heart of this candidate as they journey toward the Easter Sacraments.',
        steps: [
            'Enroll in your parish OCIA / RCIA inquiry sessions',
            'Choose a Catholic sponsor and a Confirmation Patron Saint',
            'Begin praying the Daily Rosary & Sunday Mass attendance',
            'Prepare for First Confession prior to the Easter Vigil',
        ],
    },
];

export default function SacramentCompanionPage() {
    const [trackId, setTrackId] = useState('baptism');
    const [checked, setChecked] = useState<Record<string, boolean>>({});
    const track = TRACKS.find(t => t.id === trackId) || TRACKS[0];

    const toggle = (key: string) => setChecked(prev => ({ ...prev, [key]: !prev[key] }));

    return (
        <div className="min-h-screen bg-[#120E0A] text-[#FAF6EE] py-14 px-4">
            <div className="container mx-auto max-w-3xl space-y-8">
                <div className="text-center space-y-3">
                    <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-gold-500/15 border border-gold-400/30 text-gold-300 text-xs font-bold uppercase tracking-widest">
                        <Sparkles className="w-3.5 h-3.5" /> Sacrament Milestone Companion
                    </span>
                    <h1 className="font-display text-3xl sm:text-5xl font-bold">Baptism, Marriage &amp; OCIA</h1>
                    <p className="font-serif italic text-[#CFC5B4]">
                        Free Catholic preparation checklists, prayers, and keepsake blessings for sacred milestones.
                    </p>
                </div>

                <div className="flex flex-wrap justify-center gap-2">
                    {TRACKS.map(t => (
                        <button
                            key={t.id}
                            type="button"
                            onClick={() => setTrackId(t.id)}
                            className={`px-4 py-2 rounded-full text-xs font-bold border transition-all ${
                                trackId === t.id
                                    ? 'bg-gold-500 text-[#120E0A] border-gold-400'
                                    : 'bg-[#18120D] text-[#CFC5B4] border-gold-500/25'
                            }`}
                        >
                            {t.title}
                        </button>
                    ))}
                </div>

                <div className="rounded-3xl bg-[#18120D] border border-gold-500/30 p-6 sm:p-8 space-y-5">
                    <h2 className="font-display text-2xl font-bold text-gold-300">{track.title}</h2>
                    <div className="p-4 rounded-2xl bg-[#120E0A] border border-gold-500/20 font-serif italic text-base text-[#EADFC8]">
                        &ldquo;{track.prayer}&rdquo;
                    </div>
                    <div className="space-y-2.5">
                        {track.steps.map((s, i) => {
                            const key = `${track.id}_${i}`;
                            const done = Boolean(checked[key]);
                            return (
                                <button
                                    key={key}
                                    type="button"
                                    onClick={() => toggle(key)}
                                    className="w-full p-3.5 rounded-xl bg-[#120E0A] border border-white/10 hover:border-gold-400/40 flex items-center gap-3 text-left text-xs sm:text-sm"
                                >
                                    {done ? <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0" /> : <Square className="w-4 h-4 text-gold-300 shrink-0" />}
                                    <span className={done ? 'line-through text-white/50' : 'text-[#FAF6EE]'}>{s}</span>
                                </button>
                            );
                        })}
                    </div>
                    <div className="pt-2 flex flex-wrap gap-3">
                        <Link href="/blessings/studio" className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#E8CA68] to-[#D4AF37] text-[#120E0A] font-extrabold text-xs inline-flex items-center gap-1.5">
                            <span>Create Blessing Card / Keepsake</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
