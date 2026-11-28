'use client';

import { useEffect, useRef, useState } from 'react';
import { Music, Volume2, VolumeX, Clock } from 'lucide-react';
import { speakWithVoiceMode, VoiceModeSelector } from '@/components/audio/VoiceModeSelector';

const CAROLS = [
    {
        id: 'adeste',
        title: 'Adeste Fideles (O Come, All Ye Faithful)',
        latin: 'Adeste fideles, laeti triumphantes, venite, venite in Bethlehem. Natum videte Regem angelorum: Venite adoremus, Dominum.',
        english: 'O come, all ye faithful, joyful and triumphant, O come ye, O come ye to Bethlehem. Come and behold Him, born the King of Angels: O come, let us adore Him, Christ the Lord.',
    },
    {
        id: 'silent-night',
        title: 'Silent Night (Stille Nacht)',
        latin: 'Alma nox, tacita nox! Somno quiescent omnia, sola vigilat sancta parens, dulce parvulum fovens sinu.',
        english: 'Silent night, holy night, all is calm, all is bright round yon Virgin Mother and Child. Holy Infant so tender and mild, sleep in heavenly peace.',
    },
    {
        id: 'emmanuel',
        title: 'Veni, Veni, Emmanuel (O Come, O Come, Emmanuel)',
        latin: 'Veni, veni, Emmanuel, captivum solve Israel, qui gemit in exsilio, privatus Dei Filio.',
        english: 'O come, O come, Emmanuel, and ransom captive Israel, that mourns in lonely exile here until the Son of God appear. Rejoice! Emmanuel shall come to thee, O Israel.',
    },
];

export default function ChristmasCarolsPage() {
    const [activeId, setActiveId] = useState(CAROLS[0].id);
    const [playing, setPlaying] = useState(false);
    const [sleepMins, setSleepMins] = useState<number | null>(30);
    const timerRef = useRef<any>(null);

    const active = CAROLS.find(c => c.id === activeId) || CAROLS[0];

    useEffect(() => {
        return () => {
            if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
            if (timerRef.current) clearTimeout(timerRef.current);
        };
    }, []);

    const togglePlay = (lang: 'en' | 'la') => {
        if (playing && typeof window !== 'undefined' && 'speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            setPlaying(false);
            return;
        }
        speakWithVoiceMode(lang === 'la' ? active.latin : active.english, lang === 'la' ? 'it-IT' : 'en-US');
        setPlaying(true);
        if (sleepMins) {
            if (timerRef.current) clearTimeout(timerRef.current);
            timerRef.current = setTimeout(() => {
                if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.cancel();
                setPlaying(false);
            }, sleepMins * 60 * 1000);
        }
    };

    return (
        <div className="min-h-screen bg-[#080B14] text-[#FAF6EE] py-14 px-4">
            <div className="container mx-auto max-w-3xl space-y-8">
                <div className="text-center space-y-3">
                    <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-gold-500/15 border border-gold-400/35 text-gold-300 text-xs font-bold uppercase tracking-widest">
                        <Music className="w-3.5 h-3.5" /> Sacred Christmas Audio Room
                    </span>
                    <h1 className="font-display text-3xl sm:text-5xl font-bold">Adeste Fideles &amp; Silent Night</h1>
                    <p className="font-serif italic text-[#CFC5B4]">
                        Peaceful Latin &amp; English Christmas hymns with an automatic sleep timer.
                    </p>
                    <div className="pt-2">
                        <VoiceModeSelector />
                    </div>
                </div>

                <div className="space-y-3">
                    {CAROLS.map(c => (
                        <button
                            key={c.id}
                            type="button"
                            onClick={() => { setActiveId(c.id); setPlaying(false); }}
                            className={`w-full text-left p-5 rounded-2xl border transition-all ${
                                activeId === c.id ? 'bg-[#131A2E] border-gold-400' : 'bg-[#0D1322] border-white/10'
                            }`}
                        >
                            <div className="font-display text-lg font-bold text-gold-300">{c.title}</div>
                            <p className="font-serif italic text-sm text-[#EADFC8] mt-1">{c.english}</p>
                            <p className="font-serif text-xs text-[#CFC5B4] mt-1.5">{c.latin}</p>
                        </button>
                    ))}
                </div>

                <div className="rounded-3xl bg-[#131A2E] border border-gold-400/40 p-6 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={() => togglePlay('en')}
                            data-engagement="Play Christmas Carol Audio"
                            data-category="prayer"
                            className="px-5 py-2.5 rounded-full bg-gradient-to-r from-[#E8CA68] to-[#D4AF37] text-[#090E18] font-extrabold text-xs flex items-center gap-1.5"
                        >
                            {playing ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                            <span>{playing ? 'Stop' : 'Play English'}</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => togglePlay('la')}
                            className="px-5 py-2.5 rounded-full bg-white/10 text-xs font-bold"
                        >
                            Hear Latin
                        </button>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-[#CFC5B4]">
                        <Clock className="w-4 h-4 text-gold-300" />
                        {[15, 30, 45].map(m => (
                            <button
                                key={m}
                                type="button"
                                onClick={() => setSleepMins(m)}
                                className={`px-2.5 py-1 rounded-full border ${sleepMins === m ? 'border-gold-400 text-gold-300' : 'border-white/15'}`}
                            >
                                {m}m
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
