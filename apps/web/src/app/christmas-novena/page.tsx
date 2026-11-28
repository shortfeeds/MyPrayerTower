'use client';

import { useEffect, useState } from 'react';
import { Sparkles, Volume2, RotateCcw, CheckCircle2 } from 'lucide-react';
import { speakWithVoiceMode, VoiceModeSelector } from '@/components/audio/VoiceModeSelector';

const O_ANTIPHONS = [
    { date: 'Dec 17', latin: 'O Sapientia', english: 'O Wisdom of our God Most High, guiding creation with power and love: come to teach us the path of knowledge!' },
    { date: 'Dec 18', latin: 'O Adonai', english: 'O Leader of the House of Israel, giver of the Law to Moses on Sinai: come to rescue us with your mighty power!' },
    { date: 'Dec 19', latin: 'O Radix Jesse', english: 'O Root of Jesse’s stem, sign of God’s love for all his people: come to save us without delay!' },
    { date: 'Dec 20', latin: 'O Clavis David', english: 'O Key of David and Scepter of Israel: come and bring forth from the prison house those who sit in darkness!' },
    { date: 'Dec 21', latin: 'O Oriens', english: 'O Radiant Dawn, splendor of eternal light, sun of justice: come and shine on those who dwell in darkness!' },
    { date: 'Dec 22', latin: 'O Rex Gentium', english: 'O King of all nations and keystone of the Church: come and save man, whom you formed from the dust!' },
    { date: 'Dec 23', latin: 'O Emmanuel', english: 'O Emmanuel, our King and Giver of Law: come to save us, Lord our God!' },
];

export default function ChristmasNovenaPage() {
    const [beads, setBeads] = useState(0);

    useEffect(() => {
        try {
            const saved = Number(localStorage.getItem('mpt_st_andrew_beads') || '0');
            if (Number.isFinite(saved)) setBeads(saved);
        } catch {}
    }, []);

    const updateBeads = (n: number) => {
        const clamped = Math.max(0, Math.min(15, n));
        setBeads(clamped);
        try {
            localStorage.setItem('mpt_st_andrew_beads', String(clamped));
        } catch {}
    };

    return (
        <div className="min-h-screen bg-[#120E0A] text-[#FAF6EE] py-14 px-4">
            <div className="container mx-auto max-w-4xl space-y-10">
                <div className="text-center space-y-3">
                    <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-gold-500/15 border border-gold-400/30 text-gold-300 text-xs font-bold uppercase tracking-widest">
                        <Sparkles className="w-3.5 h-3.5" /> Nov 30 – Dec 24 Devotion
                    </span>
                    <h1 className="font-display text-3xl sm:text-5xl font-bold">St. Andrew Christmas Novena &amp; O Antiphons</h1>
                    <p className="font-serif italic text-[#CFC5B4]">
                        Pray the traditional St. Andrew prayer 15 times daily until Christmas Eve, and meditate on the 7 O Antiphons.
                    </p>
                    <div className="pt-2">
                        <VoiceModeSelector />
                    </div>
                </div>

                {/* St. Andrew Novena 15-Bead Counter */}
                <div className="rounded-3xl bg-[#18120D] border-2 border-gold-500/35 p-6 sm:p-8 space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="font-display text-2xl font-bold text-gold-300">St. Andrew Christmas Novena (15x Daily)</h2>
                        <span className="px-3 py-1 rounded-full bg-gold-500/15 text-gold-200 text-xs font-mono font-bold">{beads} / 15</span>
                    </div>

                    <p className="font-serif italic text-base sm:text-lg leading-relaxed text-[#EADFC8] p-4 rounded-2xl bg-[#120E0A] border border-gold-500/20">
                        &ldquo;Hail and blessed be the hour and moment in which the Son of God was born of the most pure Virgin Mary, at midnight, in Bethlehem, in the piercing cold. In that hour vouchsafe, I beseech Thee, O my God, to hear my prayer and grant my desires, through the merits of Our Savior Jesus Christ, and of His Blessed Mother. Amen.&rdquo;
                    </p>

                    <div className="flex flex-wrap gap-2">
                        {Array.from({ length: 15 }).map((_, i) => (
                            <button
                                key={i}
                                type="button"
                                onClick={() => updateBeads(i + 1)}
                                className={`w-8 h-8 rounded-full text-xs font-bold border transition-all ${
                                    i < beads
                                        ? 'bg-gold-500 text-[#120E0A] border-gold-400'
                                        : 'bg-[#120E0A] text-[#CFC5B4] border-white/15'
                                }`}
                            >
                                {i + 1}
                            </button>
                        ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <button
                            type="button"
                            onClick={() => updateBeads(beads + 1)}
                            data-engagement="Pray St Andrew Christmas Novena"
                            data-category="prayer"
                            className="px-6 py-2.5 rounded-full bg-gradient-to-r from-[#E8CA68] to-[#D4AF37] text-[#120E0A] font-extrabold text-xs"
                        >
                            {beads >= 15 ? 'Completed 15 Today ✓' : `Pray Bead ${beads + 1} of 15`}
                        </button>
                        <button
                            type="button"
                            onClick={() => updateBeads(0)}
                            className="px-4 py-2.5 rounded-full bg-white/10 text-xs font-bold flex items-center gap-1.5"
                        >
                            <RotateCcw className="w-3.5 h-3.5" /> Reset Today
                        </button>
                        {beads >= 15 && (
                            <span className="inline-flex items-center gap-1.5 text-xs text-emerald-300 font-semibold">
                                <CheckCircle2 className="w-4 h-4" /> Today’s 15 prayers offered!
                            </span>
                        )}
                    </div>
                </div>

                {/* 7 O Antiphons */}
                <div className="space-y-3">
                    <h2 className="font-display text-2xl font-bold text-gold-300">The 7 Great O Antiphons (Dec 17–23)</h2>
                    {O_ANTIPHONS.map(a => (
                        <div key={a.date} className="rounded-2xl bg-[#18120D] border border-gold-500/25 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="space-y-1">
                                <div className="text-xs font-bold text-gold-300">{a.date} • {a.latin}</div>
                                <p className="font-serif italic text-sm text-[#EADFC8]">{a.english}</p>
                            </div>
                            <button
                                type="button"
                                onClick={() => speakWithVoiceMode(`${a.latin}. ${a.english}`)}
                                data-engagement="Listen O Antiphon"
                                data-category="prayer"
                                className="shrink-0 px-4 py-2 rounded-xl bg-white/10 hover:bg-gold-500 hover:text-[#120E0A] text-xs font-bold flex items-center gap-1.5 transition-all"
                            >
                                <Volume2 className="w-3.5 h-3.5" /> Hear Antiphon
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
